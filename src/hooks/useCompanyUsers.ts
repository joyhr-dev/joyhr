
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { CompanyUser, PendingInvitation } from "@/components/hr/company/types";

export const useCompanyUsers = (companyId: string, companyName: string) => {
  const [companyUsers, setCompanyUsers] = useState<CompanyUser[]>([]);
  const [pendingInvitations, setPendingInvitations] = useState<PendingInvitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    if (!companyId) return;
    try {
      setIsLoading(true);
      
      const { data: usersData, error: usersError } = await supabase
        .from('company_users')
        .select(`
          *,
          profiles:user_id (
            first_name,
            last_name,
            email
          )
        `)
        .eq('company_id', companyId)
        .eq('is_active', true);

      if (usersError) throw usersError;

      const transformedData: CompanyUser[] = (usersData || []).map(user => ({
        ...user,
        profiles: Array.isArray(user.profiles) ? user.profiles[0] : user.profiles
      }));

      setCompanyUsers(transformedData);

      const { data: invitationsData, error: invitesError } = await supabase
        .from('employees')
        .select('id, full_name, email')
        .eq('company_id', companyId)
        .eq('job_title', 'Invited');

      if (invitesError) throw invitesError;
      setPendingInvitations(invitationsData || []);

    } catch (error: any) {
      console.error('Error fetching company users:', error);
      toast({
        title: "Error",
        description: "Failed to load company users and invitations",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [companyId, toast]);

  useEffect(() => {
    if (companyId) {
      fetchData();
    }
  }, [companyId, fetchData]);

  const addUser = async (email: string, role: string) => {
    try {
      if (!email) {
        toast({ title: "Missing Information", description: "Email is required", variant: "destructive" });
        return false;
      }

      const { data: existingUser, error: userError } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('email', email)
        .single();

      if (userError && userError.code !== 'PGRST116') throw userError;

      if (!existingUser) {
        toast({ title: "User Not Found", description: "No user found with this email address. They need to sign up first.", variant: "destructive" });
        return false;
      }

      const { data: existingCompanyUser, error: companyUserError } = await supabase
        .from('company_users')
        .select('id')
        .eq('company_id', companyId)
        .eq('user_id', existingUser.id)
        .single();

      if (companyUserError && companyUserError.code !== 'PGRST116') throw companyUserError;

      if (existingCompanyUser) {
        toast({ title: "User Already Added", description: "This user is already part of this company", variant: "destructive" });
        return false;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const { error: insertError } = await supabase
        .from('company_users')
        .insert({ company_id: companyId, user_id: existingUser.id, role: role, created_by: user.id });

      if (insertError) throw insertError;
      
      toast({ title: "User Added", description: `${email} has been added to ${companyName}` });
      fetchData();
      return true;
    } catch (error: any) {
      console.error('Error adding user:', error);
      toast({ title: "Error", description: error.message || "Failed to add user to company", variant: "destructive" });
      return false;
    }
  };

  const removeUser = async (userId: string, userEmail: string) => {
    try {
      const { error } = await supabase
        .from('company_users')
        .update({ is_active: false })
        .eq('company_id', companyId)
        .eq('user_id', userId);

      if (error) throw error;
      toast({ title: "User Removed", description: `${userEmail} has been removed from ${companyName}` });
      fetchData();
    } catch (error: any) {
      console.error('Error removing user:', error);
      toast({ title: "Error", description: "Failed to remove user from company", variant: "destructive" });
    }
  };

  const revokeInvitation = async (invitationId: string, email: string) => {
    try {
      const { error } = await supabase
        .from('employees')
        .delete()
        .eq('id', invitationId);

      if (error) throw error;
      toast({ title: "Invitation Revoked", description: `The invitation for ${email} has been successfully revoked.` });
      fetchData();
    } catch (error: any) {
      console.error('Error revoking invitation:', error);
      toast({ title: "Error", description: "Failed to revoke invitation.", variant: "destructive" });
    }
  };

  return { companyUsers, pendingInvitations, isLoading, addUser, removeUser, revokeInvitation };
};
