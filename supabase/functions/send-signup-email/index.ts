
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
    console.log("send-signup-email invoked with body:", JSON.stringify(body, null, 2));

    const { companyCode, companyId } = await resolveCompany(supabaseAdmin, inputCompanyCode, req);

    const origin = req.headers.get("origin");
    console.log(`Headers: origin='${origin}'`);
    
    // Determine the base URL for the redirect link
    let baseUrl = siteUrl;
    if (!baseUrl) {
      console.log("`siteUrl` not provided in request body. Trying SITE_URL env var.");
      baseUrl = Deno.env.get("SITE_URL");
    }
    if (!baseUrl) {
      console.log("`SITE_URL` env var not set. Trying origin header.");
      baseUrl = origin;
    }

    // Clean up baseUrl if it ends with a slash
    if (baseUrl) {
      baseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    }
    
    console.log("Final baseUrl for redirect:", baseUrl);

    if (!baseUrl) {
      console.error("Could not determine a valid base URL for the redirect. Aborting. Please provide `siteUrl` in the request or set `SITE_URL` environment variable.");
      throw new Error("Could not determine a valid base URL for the redirect link.");
    }
    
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
    // Use a more specific status code for client-side errors like invalid company code or URL issues
    const status = error.message.includes("company") || error.message.includes("inviter") || error.message.includes("URL") ? 400 : 500;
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
