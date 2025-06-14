
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface CreateUserRequest {
  first_name: string;
  last_name: string;
  email: string;
  department: string;
  position: string;
  status: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { first_name, last_name, email, department, position, status }: CreateUserRequest = await req.json();

    // Create Supabase client with service role key for admin operations
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // Generate a UUID for the new user
    const userId = crypto.randomUUID();

    console.log("Creating user profile with ID:", userId);

    // Create the profile with the generated ID using admin client
    const { data: profileData, error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert({
        id: userId,
        first_name: first_name,
        last_name: last_name,
        email: email,
        department: department,
        position: position,
        status: status
      })
      .select()
      .single();

    if (profileError) {
      console.error('Error creating profile:', profileError);
      throw new Error(`Failed to create user profile: ${profileError.message}`);
    }

    console.log("Profile created successfully:", profileData);

    // Create the user role (default to employee)
    const { error: roleError } = await supabaseAdmin
      .from('user_roles')
      .insert({
        user_id: profileData.id,
        role: 'employee'
      });

    if (roleError) {
      console.error('Error creating user role:', roleError);
      // Continue even if role creation fails - we can fix it later
    }

    // Send signup email by calling the existing edge function
    const signupEmailResponse = await supabaseAdmin.functions.invoke('send-signup-email', {
      body: {
        email: email,
        firstName: first_name,
        lastName: last_name
      }
    });

    if (signupEmailResponse.error) {
      console.error('Error sending signup email:', signupEmailResponse.error);
      // Don't fail the user creation if email fails
    }

    console.log("User created successfully:", {
      id: profileData.id,
      email: email,
      name: `${first_name} ${last_name}`
    });

    return new Response(JSON.stringify({
      success: true,
      user: profileData,
      emailSent: !signupEmailResponse.error
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in create-user function:", error);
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
