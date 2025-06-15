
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

// Helper: Extract inviter UID from JWT in Authorization header
function extractUidFromAuthHeader(req: Request): string | undefined {
  const authHeader = req.headers.get("authorization");
  if (!authHeader) return undefined;
  const [, token] = authHeader.split(" ");
  if (!token) return undefined;
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    return payload.sub;
  } catch {
    return undefined;
  }
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, firstName, lastName, companyCode: inputCompanyCode, employeeId, siteUrl }: SignupEmailRequest = await req.json();

    let companyCode = inputCompanyCode;
    let resolvedCompanyId: string | undefined = undefined;

    // If companyCode is not provided, try to resolve from invitation sender's company
    if (!companyCode) {
      const inviterUid = extractUidFromAuthHeader(req);
      if (!inviterUid) {
        return new Response(JSON.stringify({ error: "No company code provided and unable to determine inviter's company." }), {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      // Query company_users to find an active company for this inviter
      const { data: cuRows, error: cuError } = await supabaseAdmin
        .from('company_users')
        .select('company_id')
        .eq('user_id', inviterUid)
        .eq('is_active', true);

      if (cuError || !cuRows || cuRows.length === 0) {
        return new Response(JSON.stringify({ error: "Unable to find inviter's active company." }), {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      resolvedCompanyId = cuRows[0].company_id;
      // Now get the company code for this company_id
      const { data: companyRow, error: cmpError } = await supabaseAdmin
        .from('companies')
        .select('code')
        .eq('id', resolvedCompanyId)
        .single();
      if (cmpError || !companyRow) {
        return new Response(JSON.stringify({ error: "Unable to find inviter's company code." }), {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      companyCode = companyRow.code;
    }

    const origin = req.headers.get("origin");
    const baseUrl = siteUrl || origin || Deno.env.get("SITE_URL") || "http://localhost:5173";
    
    // Build the registration URL based on whether an employeeId is present
    let redirectToUrl: string;
    if (employeeId) {
      // If an employee ID is provided, this is a direct invite. Redirect to complete profile.
      redirectToUrl = `${baseUrl}/register?employee_id=${employeeId}`;
    } else {
      // If no employee ID, this is an invitation to the public registration form.
      redirectToUrl = `${baseUrl}/register?company=${companyCode}`;
    }
    
    const { data: listUsersData, error: userError } = await supabaseAdmin.auth.admin.listUsers({ email: email });

    if (userError) {
        console.error("Error checking for user by email:", userError);
        throw userError;
    }

    const user = listUsersData.users && listUsersData.users.length > 0 ? listUsersData.users[0] : null;

    // User does not exist, send signup invitation
    if (!user) {
      const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
        type: 'signup',
        email: email,
        options: {
          redirectTo: redirectToUrl,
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

      return new Response(JSON.stringify(emailResponse), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });

    } else { // User already exists
      if (!companyCode && !resolvedCompanyId) {
        const message = "User already exists but unable to resolve companyCode for linking.";
        return new Response(JSON.stringify({ error: message }), {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      let companyIdToUse = resolvedCompanyId;
      if (!companyIdToUse) {
        // companyCode must have been provided then
        const { data: companyRow, error: companyError } = await supabaseAdmin.from('companies').select('id').eq('code', companyCode).single();
        if (companyError || !companyRow) {
          return new Response(JSON.stringify({ error: "Unable to find company for code." }), {
            status: 400,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          });
        }
        companyIdToUse = companyRow.id;
      }

      const { error: companyUserError } = await supabaseAdmin.from('company_users').insert({ company_id: companyIdToUse, user_id: user.id, role: 'employee' });
      if (companyUserError && companyUserError.code !== '23505') { // Ignore unique_violation
        throw companyUserError;
      }

      // Only update profile if employeeId is provided
      if (employeeId) {
        await supabaseAdmin.from('profiles').update({ employee_id: employeeId }).eq('id', user.id);
      }

      // If an employeeId is present, this is a direct invite for an existing user.
      // Send a magic link to sign them in and redirect to the registration page to complete their profile.
      if (employeeId) {
        const magicLinkRedirectToUrl = `${baseUrl}/register?employee_id=${employeeId}`;

        const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
          type: 'magiclink',
          email: email,
          options: {
            redirectTo: magicLinkRedirectToUrl,
          }
        });

        if (linkError) {
          console.error("Error generating magic link for existing user:", linkError);
          throw linkError;
        }

        const magicLink = linkData.properties.action_link;

        const emailResponse = await resend.emails.send({
          from: "HR Portal <onboarding@resend.dev>",
          to: [email],
          subject: "Complete Your Profile on HR Portal",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #333; text-align: center;">HR Portal Update</h1>
              <p>Hello ${firstName} ${lastName},</p>
              <p>You have been added to a new company within the HR Portal. Please click the link below to complete your profile.</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${magicLink}" 
                   style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                  Complete Your Profile
                </a>
              </div>
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; color: #666;">${magicLink}</p>
              <p style="color: #666; font-size: 14px;">Best regards,<br>The HR Portal Team</p>
            </div>
          `,
        });
        return new Response(JSON.stringify(emailResponse), {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      } else {
        // Fallback for cases where an existing user is added without a specific employee record to complete.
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
        return new Response(JSON.stringify(emailResponse), {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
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
