
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface AssignRoleRequest {
  email: string;
  role: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, role }: AssignRoleRequest = await req.json();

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

    console.log("Looking up user by email:", email);

    // First, find the user by email in the profiles table
    const { data: profileData, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('email', email)
      .single();

    if (profileError || !profileData) {
      console.error('Error finding user profile:', profileError);
      throw new Error(`User with email ${email} not found`);
    }

    console.log("Found user with ID:", profileData.id);

    // Update or insert the user role
    const { data: existingRole, error: checkError } = await supabaseAdmin
      .from('user_roles')
      .select('*')
      .eq('user_id', profileData.id)
      .single();

    if (existingRole) {
      // Update existing role
      const { error: updateError } = await supabaseAdmin
        .from('user_roles')
        .update({ role: role })
        .eq('user_id', profileData.id);

      if (updateError) {
        console.error('Error updating user role:', updateError);
        throw new Error(`Failed to update user role: ${updateError.message}`);
      }

      console.log("Updated user role to:", role);
    } else {
      // Create new role assignment
      const { error: insertError } = await supabaseAdmin
        .from('user_roles')
        .insert({
          user_id: profileData.id,
          role: role
        });

      if (insertError) {
        console.error('Error creating user role:', insertError);
        throw new Error(`Failed to create user role: ${insertError.message}`);
      }

      console.log("Assigned new role:", role);
    }

    return new Response(JSON.stringify({
      success: true,
      message: `User ${email} has been assigned the role: ${role}`,
      user: {
        id: profileData.id,
        email: email,
        role: role
      }
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in assign-admin-role function:", error);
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
