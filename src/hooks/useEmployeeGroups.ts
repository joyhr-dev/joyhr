import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useUnifiedAuth";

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

export const useEmployeeGroups = (companyId: string) => {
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
  const { user } = useAuth(); // Use unified auth hook instead of supabase.auth

  // Early return if no company ID
  if (!companyId) {
    return {
      groups: [],
      stats: { totalGroups: 0, totalMembers: 0, groupsWithCustomPolicies: 0, recentlyUpdated: 0 },
      isLoading: false,
      error: "Company ID is required",
      refreshGroups: () => {},
      createGroup: async () => { throw new Error("Company ID is required"); },
      updateGroup: async () => { throw new Error("Company ID is required"); },
      deleteGroup: async () => { throw new Error("Company ID is required"); }
    };
  }

  const fetchGroups = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Check if user exists (from dev or prod auth)
      if (!user) {
        setIsLoading(false);
        setError("User not authenticated");
        return;
      }

      // Use the provided company ID instead of fetching it
      if (!companyId) {
        throw new Error("Company ID is required");
      }

      // Check if the employee_groups table exists by trying a simple query
      const { data: groupsData, error: groupsError } = await supabase
        .from('employee_groups')
        .select('*')
        .eq('company_id', companyId)
        .limit(1);

      if (groupsError) {
        // If table doesn't exist, return empty results
        if (groupsError.code === '42P01') { // undefined_table
          console.warn('employee_groups table does not exist yet');
          return {
            groups: [],
            stats: { totalGroups: 0, totalMembers: 0, groupsWithCustomPolicies: 0, recentlyUpdated: 0 },
            isLoading: false,
            error: null,
            refreshGroups: () => {},
            createGroup: async () => { throw new Error("Groups feature not yet available"); },
            updateGroup: async () => { throw new Error("Groups feature not yet available"); },
            deleteGroup: async () => { throw new Error("Groups feature not yet available"); }
          };
        }
        throw groupsError;
      }

      // For now, return basic groups without complex joins
      const processedGroups: EmployeeGroup[] = (groupsData || []).map((group: any) => ({
        id: group.id,
        company_id: group.company_id,
        name: group.name,
        description: group.description || '',
        category: group.category || 'Custom',
        created_by: group.created_by,
        created_at: group.created_at,
        updated_at: group.updated_at,
        member_count: 0, // Will implement later
        policy_types: [] // Will implement later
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
  }, [companyId]);

  const createGroup = useCallback(async (groupData: any) => {
    try {
      // Check if user exists (from unified auth)
      if (!user) {
        throw new Error("User not authenticated");
      }

      // Use the provided company ID instead of fetching it
      if (!companyId) {
        throw new Error("Company ID is required");
      }

      // Create the group
      const { data: newGroup, error: groupError } = await supabase
        .from('employee_groups')
        .insert([{
          company_id: companyId,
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

      // Add shift assignment if specified
      if (groupData.assignedShiftId) {
        const { error: shiftError } = await supabase
          .from('employee_group_shifts')
          .insert({
            employee_group_id: newGroup.id,
            shift_id: groupData.assignedShiftId,
            effective_from: new Date().toISOString().split('T')[0],
            is_primary: true
          });

        if (shiftError) {
          console.error('Error assigning shift:', shiftError);
          // Don't fail the entire operation if shift assignment fails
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
  }, [toast, companyId]);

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
  }, [toast, companyId]);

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
  }, [toast, companyId]);

  useEffect(() => {
    if (user && companyId) {
      fetchGroups();
    }
  }, [fetchGroups, companyId, user]);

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
