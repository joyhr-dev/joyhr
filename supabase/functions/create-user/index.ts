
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

    console.log("Creating Supabase Auth user for:", email);

    // First, create the actual Supabase Auth user
    const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: email,
      email_confirm: false, // We'll send them a signup link instead
      user_metadata: {
        first_name: first_name,
        last_name: last_name
      }
    });

    if (authError) {
      console.error('Error creating auth user:', authError);
      throw new Error(`Failed to create auth user: ${authError.message}`);
    }

    if (!authUser.user) {
      throw new Error('No user returned from auth creation');
    }

    console.log("Auth user created successfully:", authUser.user.id);

    // Now update the profile with additional information
    const { data: profileData, error: profileError } = await supabaseAdmin
      .from('profiles')
      .update({
        department: department,
        position: position,
        status: status
      })
      .eq('id', authUser.user.id)
      .select()
      .single();

    if (profileError) {
      console.error('Error updating profile:', profileError);
      // Don't fail completely if profile update fails - the user exists
      console.log('Profile update failed, but user was created successfully');
    }

    console.log("Profile updated successfully:", profileData);

    // Create the user role (default to employee)
    const { error: roleError } = await supabaseAdmin
      .from('user_roles')
      .insert({
        user_id: authUser.user.id,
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
      id: authUser.user.id,
      email: email,
      name: `${first_name} ${last_name}`
    });

    return new Response(JSON.stringify({
      success: true,
      user: {
        id: authUser.user.id,
        name: `${first_name} ${last_name}`,
        email: email,
        department: department,
        position: position,
        status: status
      },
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
