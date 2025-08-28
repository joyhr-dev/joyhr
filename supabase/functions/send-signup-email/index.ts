
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import {
  supabaseAdmin,
  resend,
  corsHeaders,
  type SignupEmailRequest,
  resolveCompany,
  sendNewUserInvitation,
  handleExistingUser,
  extractUidFromAuthHeader,
} from "./utils.ts";

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("🚀 Edge function started");
    console.log("🔑 Environment check:", {
      hasSupabaseUrl: !!Deno.env.get("SUPABASE_URL"),
      hasServiceRoleKey: !!Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
      hasResendKey: !!Deno.env.get("RESEND_API_KEY"),
      supabaseUrl: Deno.env.get("SUPABASE_URL")?.substring(0, 20) + "...",
    });

    

    const body: SignupEmailRequest = await req.json();
    const { email, firstName, lastName, companyCode: inputCompanyCode, employeeId, siteUrl } = body;
    console.log("📧 send-signup-email invoked with body:", JSON.stringify(body, null, 2));

    const { companyCode, companyId } = await resolveCompany(supabaseAdmin, inputCompanyCode, req);
    console.log("🏢 Company resolved:", { companyCode, companyId });

    const origin = req.headers.get("origin");
    console.log(`🌐 Headers: origin='${origin}'`);
    
    // Determine the base URL for the redirect link
    let baseUrl = siteUrl;
    if (!baseUrl) {
      console.log("🔍 `siteUrl` not provided in request body. Trying SITE_URL env var.");
      baseUrl = Deno.env.get("SITE_URL");
    }
    if (!baseUrl) {
      console.log("🔍 `SITE_URL` env var not set. Trying origin header.");
      baseUrl = origin;
    }
    
    // Fallback to localhost for development if no URL found
    if (!baseUrl) {
      console.log("🏠 No baseUrl found, using localhost fallback for development");
      baseUrl = "http://localhost:8080";
    }

    // Clean up baseUrl if it ends with a slash
    if (baseUrl) {
      baseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    }
    
    console.log("✅ Final baseUrl for redirect:", baseUrl);

    if (!baseUrl) {
      console.error("❌ Could not determine a valid base URL for the redirect. Aborting.");
      throw new Error("Could not determine a valid base URL for the redirect link.");
    }
    
    // For the new token-based system, we just pass the base URL
    // The sendNewUserInvitation function will create the proper token-based link
    const redirectToUrl = baseUrl;
    
    console.log("🔗 Base URL for token generation:", redirectToUrl);

    console.log("📧 Sending new user invitation...");
    // Always send new user invitation - don't check if user exists
    // The user will only be created in Auth after HR Admin approves the application
    
    // Extract inviter ID from the request
    const inviterUid = extractUidFromAuthHeader(req);
    if (!inviterUid) {
      throw new Error("Unable to determine inviter's identity");
    }
    
    const emailResponse = await sendNewUserInvitation(supabaseAdmin, resend, {
      email,
      firstName,
      lastName,
      companyCode,
      employeeId,
      redirectToUrl,
      inviterId: inviterUid,
    });
    console.log("✅ New user invitation sent:", emailResponse);

    console.log("🎉 Edge function completed successfully");
    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error: any) {
    console.error("💥 Error in send-signup-email function:", error);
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
