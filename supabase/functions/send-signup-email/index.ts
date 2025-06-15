
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import {
  supabaseAdmin,
  resend,
  corsHeaders,
  type SignupEmailRequest,
  resolveCompany,
  sendNewUserInvitation,
  handleExistingUser,
} from "./utils.ts";

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body: SignupEmailRequest = await req.json();
    const { email, firstName, lastName, companyCode: inputCompanyCode, employeeId, siteUrl } = body;

    const { companyCode, companyId } = await resolveCompany(supabaseAdmin, inputCompanyCode, req);

    const origin = req.headers.get("origin");
    const baseUrl = siteUrl || origin || Deno.env.get("SITE_URL") || "http://localhost:5173";
    
    let redirectToUrl: string;
    if (employeeId) {
      redirectToUrl = `${baseUrl}/register?employee_id=${employeeId}`;
    } else {
      redirectToUrl = `${baseUrl}/register?company=${companyCode}`;
    }
    
    const { data: listUsersData, error: userError } = await supabaseAdmin.auth.admin.listUsers({ email: email });

    if (userError) {
        console.error("Error checking for user by email:", userError);
        throw userError;
    }

    const user = listUsersData.users?.[0];

    let emailResponse;

    if (!user) {
      emailResponse = await sendNewUserInvitation(supabaseAdmin, resend, {
        email,
        firstName,
        lastName,
        companyCode,
        employeeId,
        redirectToUrl,
      });
    } else {
      emailResponse = await handleExistingUser(supabaseAdmin, resend, {
        user,
        companyId,
        employeeId,
        email,
        firstName,
        lastName,
        baseUrl,
      });
    }

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error: any) {
    console.error("Error in send-signup-email function:", error);
    // Use a more specific status code for client-side errors like invalid company code
    const status = error.message.includes("company") || error.message.includes("inviter") ? 400 : 500;
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
