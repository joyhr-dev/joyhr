
import { createClient, SupabaseClient, User } from "npm:@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";

// This file contains helpers for the send-signup-email function.

export const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

export const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

export interface SignupEmailRequest {
  email: string;
  firstName: string;
  lastName: string;
  companyCode?: string;
  employeeId?: string;
  siteUrl?: string;
}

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

export async function resolveCompany(
  supabase: SupabaseClient,
  companyCode: string | undefined,
  req: Request
): Promise<{ companyCode: string; companyId: string }> {
  if (companyCode) {
    const { data: company, error } = await supabase
      .from("companies")
      .select("id, code")
      .eq("code", companyCode)
      .single();
    if (error || !company) {
      throw new Error("Unable to find company for the provided code.");
    }
    return { companyCode: company.code, companyId: company.id };
  }

  const inviterUid = extractUidFromAuthHeader(req);
  if (!inviterUid) {
    throw new Error(
      "No company code provided and unable to determine inviter's company."
    );
  }

  const { data: cuRows, error: cuError } = await supabase
    .from("company_users")
    .select("company_id")
    .eq("user_id", inviterUid)
    .eq("is_active", true)
    .limit(1);

  if (cuError || !cuRows || cuRows.length === 0) {
    throw new Error("Unable to find inviter's active company.");
  }

  const companyId = cuRows[0].company_id;
  const { data: companyRow, error: cmpError } = await supabase
    .from("companies")
    .select("code")
    .eq("id", companyId)
    .single();

  if (cmpError || !companyRow) {
    throw new Error("Unable to find inviter's company code.");
  }

  return { companyCode: companyRow.code, companyId };
}

export async function sendNewUserInvitation(
  supabase: SupabaseClient,
  resendClient: Resend,
  { email, firstName, lastName, companyCode, employeeId, redirectToUrl }:
  { email: string; firstName: string; lastName: string; companyCode: string; employeeId?: string; redirectToUrl: string; }
) {
  const { data, error } = await supabase.auth.admin.generateLink({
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

  if (error || !data) {
    console.error("Error generating signup link:", error);
    throw error || new Error("Failed to generate signup link");
  }

  const signupLink = data.properties.action_link;

  return resendClient.emails.send({
    from: "HR Portal <onboarding@resend.dev>",
    to: [email],
    subject: "Welcome to HR Portal - Complete Your Registration",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #333; text-align: center;">Welcome to HR Portal!</h1>
        <p>Hello ${firstName} ${lastName},</p>
        <p>You have been invited to join our HR Portal. To complete your registration and set up your account, please click the link below:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${signupLink}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Complete Your Registration</a>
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
}

export async function handleExistingUser(
  supabase: SupabaseClient,
  resendClient: Resend,
  { user, companyId, employeeId, email, firstName, lastName, baseUrl }:
  { user: User; companyId: string; employeeId?: string; email: string; firstName: string; lastName: string; baseUrl: string; }
) {
    const { error: companyUserError } = await supabase.from('company_users').insert({ company_id: companyId, user_id: user.id, role: 'employee' });
    if (companyUserError && companyUserError.code !== '23505') { // Ignore unique_violation
        throw companyUserError;
    }

    if (employeeId) {
        await supabase.from('profiles').update({ employee_id: employeeId }).eq('id', user.id);
    }
    
    if (employeeId) {
      const magicLinkRedirectToUrl = `${baseUrl}/register?employee_id=${employeeId}`;

      const { data, error } = await supabase.auth.admin.generateLink({
        type: 'magiclink',
        email: email,
        options: {
          redirectTo: magicLinkRedirectToUrl,
        }
      });

      if (error || !data) {
        console.error("Error generating magic link for existing user:", error);
        throw error || new Error("Failed to generate magic link");
      }
      
      const magicLink = data.properties.action_link;

      return resendClient.emails.send({
        from: "HR Portal <onboarding@resend.dev>",
        to: [email],
        subject: "Complete Your Profile on HR Portal",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #333; text-align: center;">HR Portal Update</h1>
            <p>Hello ${firstName} ${lastName},</p>
            <p>You have been added to a new company within the HR Portal. Please click the link below to complete your profile.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${magicLink}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Complete Your Profile</a>
            </div>
            <p>Or copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #666;">${magicLink}</p>
            <p style="color: #666; font-size: 14px;">Best regards,<br>The HR Portal Team</p>
          </div>
        `,
      });
    } else {
        const loginLink = `${baseUrl}/app`;
        return resendClient.emails.send({
          from: "HR Portal <onboarding@resend.dev>",
          to: [email],
          subject: "You've been added to a company on HR Portal",
          html: `
            <div style="font-family: Arial, sans-serif; max-w: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #333; text-align: center;">HR Portal Update</h1>
              <p>Hello ${firstName} ${lastName},</p>
              <p>You have been added to a new company within the HR Portal. Your employee details have been updated.</p>
              <p>You can log in to your existing account to view the details.</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${loginLink}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Access Your Account</a>
              </div>
              <p style="color: #666; font-size: 14px;">Best regards,<br>The HR Portal Team</p>
            </div>
          `,
        });
    }
}
