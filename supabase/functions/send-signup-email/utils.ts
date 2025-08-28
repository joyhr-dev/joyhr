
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

export function extractUidFromAuthHeader(req: Request): string | undefined {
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
  { email, firstName, lastName, companyCode, employeeId, redirectToUrl, inviterId }:
  { email: string; firstName: string; lastName: string; companyCode: string; employeeId?: string; redirectToUrl: string; inviterId: string; }
) {
  // Get the actual company name and ID from the company code
  const { data: company, error: companyError } = await supabase
    .from("companies")
    .select("name, id")
    .eq("code", companyCode)
    .single();
  
  if (companyError || !company) {
    console.error("❌ Error fetching company name:", companyError);
    throw new Error("Unable to find company name");
  }
  
  const companyName = company.name;
  const companyId = company.id;
  console.log("🔗 Generating invitation token for:", { email, firstName, lastName, companyCode, companyId, employeeId, redirectToUrl });
  
  // Generate a unique invitation token
  const token = crypto.randomUUID();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // Token expires in 7 days
  
  // Create invitation token record
  const { error: tokenError } = await supabase
    .from("invitation_tokens")
    .insert({
      token,
      email,
      first_name: firstName,
      last_name: lastName,
      company_id: companyId,
      employee_id: employeeId || null,
      expires_at: expiresAt.toISOString(),
      created_by: inviterId
    });
  
  if (tokenError) {
    console.error("❌ Error creating invitation token:", tokenError);
    throw new Error("Failed to create invitation token");
  }
  
  // Create the unique invitation link
  const baseUrl = redirectToUrl.split('/register')[0]; // Extract base URL
  const invitationLink = `${baseUrl}/register?token=${token}`;
  
  console.log("✅ Invitation token created successfully");
  console.log("🔗 Invitation link:", invitationLink);

  console.log("📧 Preparing to send email via Resend...");
  console.log("📧 Email details:", {
    from: "HR Portal <onboarding@resend.dev>",
    to: email,
    subject: "Welcome to HR Portal - Complete Your Registration"
  });

  try {
    const emailResult = await resendClient.emails.send({
      from: "HR Portal <onboarding@joy-hr.com>",
      to: [email],
      subject: `Welcome to ${companyName}!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8f9fa;">
          <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2563eb; margin: 0; font-size: 28px;">Welcome to ${companyName}!</h1>
              <p style="color: #6b7280; margin: 10px 0 0 0; font-size: 16px;">powered by Joy HR</p>
            </div>
            
            <div style="background-color: #eff6ff; padding: 20px; border-radius: 8px; border-left: 4px solid #2563eb; margin-bottom: 25px;">
              <h2 style="color: #1e40af; margin: 0 0 15px 0; font-size: 20px;">🎯 What You'll Do Next</h2>
              <p style="color: #374151; margin: 0; line-height: 1.6;">
                You'll complete your basic personal information first. After that, our HR team will continue with the remaining sensitive data to complete your full onboarding process.
              </p>
            </div>
            
            <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
              Hello <strong>${firstName}</strong>,<br><br>
              Welcome to the team! We're excited to have you on board. To get started with your onboarding process, please complete your basic information by clicking the button below.
            </p>
            
            <div style="text-align: center; margin: 35px 0;">
              <a href="${invitationLink}" style="background-color: #2563eb; color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-size: 16px; font-weight: 600; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3); transition: all 0.3s ease;">
                Complete My Basic Information
              </a>
            </div>
            
            <div style="background-color: #f3f4f6; padding: 15px; border-radius: 6px; margin: 25px 0;">
              <p style="color: #6b7280; font-size: 14px; margin: 0; text-align: center;">
                <strong>Alternative:</strong> If the button doesn't work, copy and paste this link into your browser:
              </p>
              <p style="word-break: break-all; color: #2563eb; font-size: 13px; margin: 10px 0 0 0; text-align: center; font-family: monospace;">
                ${invitationLink}
              </p>
            </div>
            
            <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 25px;">
              <p style="color: #6b7280; font-size: 14px; margin: 0; text-align: center;">
                <strong>Your email for login:</strong> ${email}<br>
                <strong>This invitation link expires in 7 days.</strong><br>
                If you have any questions, please contact your HR administrator.
              </p>
            </div>
            
            <div style="text-align: center; margin-top: 25px;">
              <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                Best regards,<br>
                <strong>The ${companyName} Team</strong>
              </p>
            </div>
          </div>
        </div>
      `,
    });

    console.log("✅ Email sent successfully via Resend:", emailResult);
    return emailResult;
  } catch (emailError) {
    console.error("💥 Error sending email via Resend:", emailError);
    throw emailError;
  }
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
        from: "HR Portal <onboarding@joy-hr.com>",
        to: [email],
        subject: "Complete Your Profile on HR Portal",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8f9fa;">
            <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
              <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #2563eb; margin: 0; font-size: 28px;">Complete Your Profile</h1>
                <p style="color: #6b7280; margin: 10px 0 0 0; font-size: 16px;">powered by Joy HR</p>
              </div>
              
              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                Hello <strong>${firstName}</strong>,<br><br>
                You have been added to a new company within the HR Portal. Please click the link below to complete your profile.
              </p>
              
              <div style="text-align: center; margin: 35px 0;">
                <a href="${magicLink}" style="background-color: #2563eb; color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-size: 16px; font-weight: 600; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3); transition: all 0.3s ease;">
                  Complete Your Profile
                </a>
              </div>
              
              <div style="background-color: #f3f4f6; padding: 15px; border-radius: 6px; margin: 25px 0;">
                <p style="color: #6b7280; font-size: 14px; margin: 0; text-align: center;">
                  <strong>Alternative:</strong> If the button doesn't work, copy and paste this link into your browser:
                </p>
                <p style="word-break: break-all; color: #2563eb; font-size: 13px; margin: 10px 0 0 0; text-align: center; font-family: monospace;">
                  ${magicLink}
                </p>
              </div>
              
              <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 25px;">
                <p style="color: #6b7280; font-size: 14px; margin: 0; text-align: center;">
                  <strong>Your email for login:</strong> ${email}<br>
                  If you have any questions, please contact your HR administrator.
                </p>
              </div>
              
              <div style="text-align: center; margin-top: 25px;">
                <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                  Best regards,<br>
                  <strong>The HR Portal Team</strong>
                </p>
              </div>
            </div>
          </div>
        `,
      });
    } else {
        const loginLink = `${baseUrl}/app`;
        return resendClient.emails.send({
          from: "HR Portal <onboarding@joy-hr.com>",
          to: [email],
          subject: "You've been added to a company on HR Portal",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8f9fa;">
              <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <div style="text-align: center; margin-bottom: 30px;">
                  <h1 style="color: #2563eb; margin: 0; font-size: 28px;">Company Access Updated</h1>
                  <p style="color: #6b7280; margin: 10px 0 0 0; font-size: 16px;">powered by Joy HR</p>
                </div>
                
                <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                  Hello <strong>${firstName}</strong>,<br><br>
                  You have been added to a new company within the HR Portal. Your employee details have been updated.
                </p>
                
                <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                  You can log in to your existing account to view the details.
                </p>
                
                <div style="text-align: center; margin: 35px 0;">
                  <a href="${loginLink}" style="background-color: #2563eb; color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-size: 16px; font-weight: 600; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3); transition: all 0.3s ease;">
                    Access Your Account
                  </a>
                </div>
                
                <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 25px;">
                  <p style="color: #6b7280; font-size: 14px; margin: 0; text-align: center;">
                    <strong>Your email for login:</strong> ${email}<br>
                    If you have any questions, please contact your HR administrator.
                  </p>
                </div>
                
                <div style="text-align: center; margin-top: 25px;">
                  <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                    Best regards,<br>
                    <strong>The HR Portal Team</strong>
                  </p>
                </div>
              </div>
            </div>
          `,
        });
    }
}
