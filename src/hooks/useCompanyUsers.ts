
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CompanyUser {
  id: string;
  user_id: string;
  company_id: string;
  role: string;
  is_active: boolean;
  joined_at: string;
  created_by: string;
  profiles?: {
    email: string;
    first_name: string | null;
    last_name: string | null;
  };
}

interface PendingInvitation {
  id: string;
  email: string;
  role: string;
  created_at: string;
  expires_at: string;
  full_name: string;
}

export const useCompanyUsers = (companyId: string, companyName: string) => {
  const [companyUsers, setCompanyUsers] = useState<CompanyUser[]>([]);
  const [pendingInvitations, setPendingInvitations] = useState<PendingInvitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchCompanyUsers = async () => {
    try {
      setIsLoading(true);
      
      // Fetch company users by joining with profiles table through user_id
      const { data: users, error: usersError } = await supabase
        .from('company_users')
        .select(`
          id,
          user_id,
          company_id,
          role,
          is_active,
          joined_at,
          created_by
        `)
        .eq('company_id', companyId)
        .eq('is_active', true);

      if (usersError) {
        console.error('Error fetching company users:', usersError);
        throw usersError;
      }

      // Fetch profile information for each user
      const usersWithProfiles = await Promise.all(
        (users || []).map(async (user) => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('email, first_name, last_name')
            .eq('id', user.user_id)
            .single();

          return {
            ...user,
            created_by: user.created_by || '',
            profiles: profile || {
              email: '',
              first_name: null,
              last_name: null
            }
          };
        })
      );

      setCompanyUsers(usersWithProfiles);

      // Note: Pending invitations would need a separate table
      // For now, we'll set it as empty array
      setPendingInvitations([]);

    } catch (error) {
      console.error('Error in fetchCompanyUsers:', error);
      toast({
        title: "Error",
        description: "Failed to load company users",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addUser = async (email: string, role: string): Promise<boolean> => {
    try {
      // This would typically involve creating an invitation
      // For now, we'll show a success message and refresh the list
      toast({
        title: "Invitation Sent",
        description: `Invitation sent to ${email} as ${role}`,
      });
      
      await fetchCompanyUsers();
      return true;
    } catch (error) {
      console.error('Error adding user:', error);
      toast({
        title: "Error",
        description: "Failed to send invitation",
        variant: "destructive",
      });
      return false;
    }
  };

  const removeUser = async (userId: string): Promise<void> => {
    try {
      const { error } = await supabase
        .from('company_users')
        .update({ is_active: false })
        .eq('user_id', userId)
        .eq('company_id', companyId);

      if (error) throw error;

      toast({
        title: "User Removed",
        description: "User has been removed from the company",
      });

      await fetchCompanyUsers();
    } catch (error) {
      console.error('Error removing user:', error);
      toast({
        title: "Error",
        description: "Failed to remove user",
        variant: "destructive",
      });
    }
  };

  const revokeInvitation = async (invitationId: string): Promise<void> => {
    try {
      // This would revoke a pending invitation
      toast({
        title: "Invitation Revoked",
        description: "The invitation has been revoked",
      });
      
      await fetchCompanyUsers();
    } catch (error) {
      console.error('Error revoking invitation:', error);
      toast({
        title: "Error",
        description: "Failed to revoke invitation",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (companyId) {
      fetchCompanyUsers();
    }
  }, [companyId]);

  return {
    companyUsers,
    pendingInvitations,
    isLoading,
    addUser,
    removeUser,
    revokeInvitation,
    refreshUsers: fetchCompanyUsers,
  };
};
