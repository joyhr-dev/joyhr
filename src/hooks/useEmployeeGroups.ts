import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface EmployeeGroup {
  id: string;
  company_id: string;
  name: string;
  description: string;
  category: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  member_count: number;
  policy_types: string[];
}

export interface GroupStats {
  totalGroups: number;
  totalMembers: number;
  groupsWithCustomPolicies: number;
  recentlyUpdated: number;
}

export const useEmployeeGroups = () => {
  const [groups, setGroups] = useState<EmployeeGroup[]>([]);
  const [stats, setStats] = useState<GroupStats>({
    totalGroups: 0,
    totalMembers: 0,
    groupsWithCustomPolicies: 0,
    recentlyUpdated: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchGroups = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Check user authentication
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated");
      }

      // Get user's company
      const { data: userCompanies, error: companiesError } = await supabase
        .from('company_users')
        .select('company_id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (companiesError || !userCompanies) {
        throw new Error("Company not found");
      }

      // Fetch groups with member count and policy information
      const { data: groupsData, error: groupsError } = await supabase
        .from('employee_groups')
        .select(`
          *,
          employee_group_members!inner(count),
          employee_group_policies!inner(policy_type, policy_inheritance)
        `)
        .eq('company_id', userCompanies.company_id);

      if (groupsError) {
        throw groupsError;
      }

      // Process groups data
      const processedGroups: EmployeeGroup[] = (groupsData || []).map((group: any) => ({
        id: group.id,
        company_id: group.company_id,
        name: group.name,
        description: group.description || '',
        category: group.category || 'Custom',
        created_by: group.created_by,
        created_at: group.created_at,
        updated_at: group.updated_at,
        member_count: group.employee_group_members?.[0]?.count || 0,
        policy_types: group.employee_group_policies?.map((p: any) => p.policy_type) || []
      }));

      setGroups(processedGroups);

      // Calculate stats
      const totalMembers = processedGroups.reduce((sum, group) => sum + group.member_count, 0);
      const groupsWithCustomPolicies = processedGroups.filter(group => 
        group.policy_types.length > 0
      ).length;
      const recentlyUpdated = processedGroups.filter(group => {
        const lastMonth = new Date();
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        return new Date(group.updated_at) > lastMonth;
      }).length;

      setStats({
        totalGroups: processedGroups.length,
        totalMembers,
        groupsWithCustomPolicies,
        recentlyUpdated
      });

    } catch (err: any) {
      console.error("Error fetching groups:", err);
      setError(err.message || "Failed to fetch groups");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createGroup = useCallback(async (groupData: any) => {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated");
      }

      const { data: userCompanies, error: companiesError } = await supabase
        .from('company_users')
        .select('company_id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (companiesError || !userCompanies) {
        throw new Error("Company not found");
      }

      // Create the group
      const { data: newGroup, error: groupError } = await supabase
        .from('employee_groups')
        .insert([{
          company_id: userCompanies.company_id,
          name: groupData.name,
          description: groupData.description,
          category: groupData.category,
          created_by: user.id
        }])
        .select()
        .single();

      if (groupError) {
        throw groupError;
      }

      // Add members
      if (groupData.members && groupData.members.length > 0) {
        const memberData = groupData.members.map((memberId: string) => ({
          group_id: newGroup.id,
          employee_id: memberId,
          role: 'member'
        }));

        const { error: membersError } = await supabase
          .from('employee_group_members')
          .insert(memberData);

        if (membersError) {
          throw membersError;
        }
      }

      // Add policies
      if (groupData.policies) {
        const policyData = Object.entries(groupData.policies).map(([policyType, config]: [string, any]) => ({
          group_id: newGroup.id,
          policy_type: policyType,
          policy_inheritance: config.inheritance,
          custom_policy_id: config.customPolicyId || null,
          override_value: config.overrideValue || null
        }));

        const { error: policiesError } = await supabase
          .from('employee_group_policies')
          .insert(policyData);

        if (policiesError) {
          throw policiesError;
        }
      }

      toast({
        title: "Group Created Successfully",
        description: `${groupData.name} has been created with ${groupData.members?.length || 0} members.`,
      });

      return newGroup;
    } catch (err: any) {
      console.error("Error creating group:", err);
      toast({
        title: "Error",
        description: err.message || "Failed to create group",
        variant: "destructive",
      });
      throw err;
    }
  }, [toast]);

  const updateGroup = useCallback(async (groupId: string, groupData: any) => {
    try {
      // Update group basic info
      const { error: groupError } = await supabase
        .from('employee_groups')
        .update({
          name: groupData.name,
          description: groupData.description,
          category: groupData.category,
          updated_at: new Date().toISOString()
        })
        .eq('id', groupId);

      if (groupError) {
        throw groupError;
      }

      // Update members
      const { error: deleteMembersError } = await supabase
        .from('employee_group_members')
        .delete()
        .eq('group_id', groupId);

      if (deleteMembersError) {
        throw deleteMembersError;
      }

      if (groupData.members && groupData.members.length > 0) {
        const memberData = groupData.members.map((memberId: string) => ({
          group_id: groupId,
          employee_id: memberId,
          role: 'member'
        }));

        const { error: membersError } = await supabase
          .from('employee_group_members')
          .insert(memberData);

        if (membersError) {
          throw membersError;
        }
      }

      // Update policies
      const { error: deletePoliciesError } = await supabase
        .from('employee_group_policies')
        .delete()
        .eq('group_id', groupId);

      if (deletePoliciesError) {
        throw deletePoliciesError;
      }

      if (groupData.policies) {
        const policyData = Object.entries(groupData.policies).map(([policyType, config]: [string, any]) => ({
          group_id: groupId,
          policy_type: policyType,
          policy_inheritance: config.inheritance,
          custom_policy_id: config.customPolicyId || null,
          override_value: config.overrideValue || null
        }));

        const { error: policiesError } = await supabase
          .from('employee_group_policies')
          .insert(policyData);

        if (policiesError) {
          throw policiesError;
        }
      }

      toast({
        title: "Group Updated Successfully",
        description: `${groupData.name} has been updated.`,
      });

      return true;
    } catch (err: any) {
      console.error("Error updating group:", err);
      toast({
        title: "Error",
        description: err.message || "Failed to update group",
        variant: "destructive",
      });
      throw err;
    }
  }, [toast]);

  const deleteGroup = useCallback(async (groupId: string) => {
    try {
      // Delete policies first
      const { error: policiesError } = await supabase
        .from('employee_group_policies')
        .delete()
        .eq('group_id', groupId);

      if (policiesError) {
        throw policiesError;
      }

      // Delete members
      const { error: membersError } = await supabase
        .from('employee_group_members')
        .delete()
        .eq('group_id', groupId);

      if (membersError) {
        throw membersError;
      }

      // Delete group
      const { error: groupError } = await supabase
        .from('employee_groups')
        .delete()
        .eq('id', groupId);

      if (groupError) {
        throw groupError;
      }

      toast({
        title: "Group Deleted Successfully",
        description: "The group has been deleted and all members reverted to global policies.",
      });

      return true;
    } catch (err: any) {
      console.error("Error deleting group:", err);
      toast({
        title: "Error",
        description: err.message || "Failed to delete group",
        variant: "destructive",
      });
      throw err;
    }
  }, [toast]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  return {
    groups,
    stats,
    isLoading,
    error,
    refreshGroups: fetchGroups,
    createGroup,
    updateGroup,
    deleteGroup
  };
};
