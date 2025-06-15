
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "npm:@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface SignupEmailRequest {
  email: string;
  firstName: string;
  lastName: string;
  companyCode?: string;
  employeeId?: string;
  siteUrl?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, firstName, lastName, companyCode, employeeId, siteUrl }: SignupEmailRequest = await req.json();

    const origin = req.headers.get("origin");
    
    console.log(`send-signup-email: received siteUrl: ${siteUrl}, origin: ${origin}`);

    const baseUrl = siteUrl || origin || Deno.env.get("SITE_URL") || "http://localhost:5173";
    
    console.log(`send-signup-email: using baseUrl: ${baseUrl}`);

    const { data: listUsersData, error: userError } = await supabaseAdmin.auth.admin.listUsers({ email: email });

    if (userError) {
        console.error("Error checking for user by email:", userError);
        throw userError;
    }

    const user = listUsersData.users && listUsersData.users.length > 0 ? listUsersData.users[0] : null;

    // User does not exist, send signup invitation
    if (!user) {
      console.log(`User with email ${email} not found. Sending signup invitation.`);
      const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
        type: 'signup',
        email: email,
        options: {
          redirectTo: `${baseUrl}/app`, // Redirect to the dashboard after signup
          data: {
            first_name: firstName,
            last_name: lastName,
            company_code: companyCode,
            employee_id: employeeId
          }
        }
      });

      if (linkError) {
        console.error("Error generating signup link:", linkError);
        throw linkError;
      }

      const signupLink = linkData.properties.action_link;

      const emailResponse = await resend.emails.send({
        from: "HR Portal <onboarding@resend.dev>",
        to: [email],
        subject: "Welcome to HR Portal - Complete Your Registration",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #333; text-align: center;">Welcome to HR Portal!</h1>
            <p>Hello ${firstName} ${lastName},</p>
            <p>You have been invited to join our HR Portal. To complete your registration and set up your account, please click the link below:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${signupLink}" 
                 style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Complete Your Registration
              </a>
            </div>
            <p>Or copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #666;">${signupLink}</p>
            <p>Your email address for login is: <strong>${email}</strong></p>
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
            <p style="color: #666; font-size: 14px;">If you did not expect this invitation, please contact your HR administrator.</p>
            <p style="color: #666; font-size: 14px;">Best regards,<br>The HR Portal Team</p>
          </div>
        `,
      });

      console.log("Signup email sent successfully:", emailResponse);
      return new Response(JSON.stringify(emailResponse), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });

    } else { // User already exists
      console.log(`User with email ${email} already exists. Linking to company and sending notification.`);

      if (!companyCode || !employeeId) {
        const message = "User already exists but companyCode or employeeId not provided for linking.";
        console.warn(message);
        return new Response(JSON.stringify({ error: message }), {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      const { data: company, error: companyError } = await supabaseAdmin.from('companies').select('id').eq('code', companyCode).single();
      if (companyError) {
        console.error("Error fetching company by code:", companyError);
        throw companyError;
      }
      if (!company) throw new Error(`Company with code ${companyCode} not found.`);

      const { error: companyUserError } = await supabaseAdmin.from('company_users').insert({ company_id: company.id, user_id: user.id, role: 'employee' });
      if (companyUserError && companyUserError.code !== '23505') { // Ignore unique_violation
        console.error("Error linking user to company:", companyUserError);
        throw companyUserError;
      }

      const { error: profileError } = await supabaseAdmin.from('profiles').update({ employee_id: employeeId }).eq('id', user.id);
      if (profileError) {
        console.error("Error updating profile with employee_id:", profileError);
        throw profileError;
      }

      const loginLink = `${baseUrl}/app`;
      const emailResponse = await resend.emails.send({
        from: "HR Portal <onboarding@resend.dev>",
        to: [email],
        subject: "You've been added to a company on HR Portal",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #333; text-align: center;">HR Portal Update</h1>
            <p>Hello ${firstName} ${lastName},</p>
            <p>You have been added to a new company within the HR Portal. Your employee details have been updated.</p>
            <p>You can log in to your existing account to view the details.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${loginLink}" 
                 style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Access Your Account
              </a>
            </div>
            <p style="color: #666; font-size: 14px;">Best regards,<br>The HR Portal Team</p>
          </div>
        `,
      });
      console.log("Existing user notification email sent successfully:", emailResponse);
      return new Response(JSON.stringify(emailResponse), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

  } catch (error: any) {
    console.error("Error in send-signup-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
