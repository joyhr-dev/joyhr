import { supabase } from '../integrations/supabase/client';
import { Database } from '../integrations/supabase/types';

type EmployeeGroup = Database['public']['Tables']['employee_groups']['Row'];
type EmployeeGroupInsert = Database['public']['Tables']['employee_groups']['Insert'];
type EmployeeGroupUpdate = Database['public']['Tables']['employee_groups']['Update'];

type EmployeeGroupMembership = Database['public']['Tables']['employee_group_memberships']['Row'];
type EmployeeGroupMembershipInsert = Database['public']['Tables']['employee_group_memberships']['Insert'];
type EmployeeGroupMembershipUpdate = Database['public']['Tables']['employee_group_memberships']['Update'];

type GroupLeavePolicyAssignment = Database['public']['Tables']['group_leave_policy_assignments']['Row'];
type GroupLeavePolicyAssignmentInsert = Database['public']['Tables']['group_leave_policy_assignments']['Insert'];

export interface EmployeeGroupWithDetails extends EmployeeGroup {
  members: EmployeeGroupMembership[];
  assigned_policies: GroupLeavePolicyAssignment[];
  member_count: number;
}

export interface EmployeeGroupMember extends EmployeeGroupMembership {
  profile: {
    id: string;
    first_name: string | null;
    last_name: string | null;
    email: string;
  };
}

export class EmployeeGroupsService {
  // ==============================================
  // EMPLOYEE GROUPS CRUD
  // ==============================================

  static async getEmployeeGroups(companyId: string): Promise<EmployeeGroup[]> {
    const { data, error } = await supabase
      .from('employee_groups')
      .select('*')
      .eq('company_id', companyId)
      .order('name');

    if (error) throw error;
    return data || [];
  }

  static async getEmployeeGroupWithDetails(groupId: string): Promise<EmployeeGroupWithDetails | null> {
    const { data: group, error: groupError } = await supabase
      .from('employee_groups')
      .select('*')
      .eq('id', groupId)
      .single();

    if (groupError) throw groupError;
    if (!group) return null;

    const { data: members, error: membersError } = await supabase
      .from('employee_group_memberships')
      .select(`
        *,
        profiles!inner (
          id,
          first_name,
          last_name,
          email
        )
      `)
      .eq('group_id', groupId)
      .eq('is_active', true);

    if (membersError) throw membersError;

    const { data: assignedPolicies, error: policiesError } = await supabase
      .from('group_leave_policy_assignments')
      .select(`
        *,
        leave_policies (
          id,
          name,
          description
        )
      `)
      .eq('group_id', groupId)
      .eq('is_active', true);

    if (policiesError) throw policiesError;

    return {
      ...group,
      members: members || [],
      assigned_policies: assignedPolicies || [],
      member_count: members?.length || 0
    };
  }

  static async createEmployeeGroup(group: EmployeeGroupInsert): Promise<EmployeeGroup> {
    const { data, error } = await supabase
      .from('employee_groups')
      .insert(group)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateEmployeeGroup(
    groupId: string,
    updates: EmployeeGroupUpdate
  ): Promise<EmployeeGroup> {
    const { data, error } = await supabase
      .from('employee_groups')
      .update(updates)
      .eq('id', groupId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async deleteEmployeeGroup(groupId: string): Promise<void> {
    const { error } = await supabase
      .from('employee_groups')
      .delete()
      .eq('id', groupId);

    if (error) throw error;
  }

  static async toggleEmployeeGroupStatus(groupId: string): Promise<EmployeeGroup> {
    const { data, error } = await supabase
      .from('employee_groups')
      .update({ is_active: supabase.sql`NOT is_active` })
      .eq('id', groupId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // ==============================================
  // GROUP MEMBERSHIPS
  // ==============================================

  static async getGroupMembers(groupId: string): Promise<EmployeeGroupMember[]> {
    const { data, error } = await supabase
      .from('employee_group_memberships')
      .select(`
        *,
        profiles!inner (
          id,
          first_name,
          last_name,
          email
        )
      `)
      .eq('group_id', groupId)
      .eq('is_active', true)
      .order('joined_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async addMemberToGroup(
    groupId: string,
    employeeId: string
  ): Promise<EmployeeGroupMembership> {
    const { data, error } = await supabase
      .from('employee_group_memberships')
      .insert({
        group_id: groupId,
        employee_id: employeeId,
        is_active: true
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async removeMemberFromGroup(
    groupId: string,
    employeeId: string
  ): Promise<void> {
    const { error } = await supabase
      .from('employee_group_memberships')
      .update({ 
        is_active: false,
        left_at: new Date().toISOString()
      })
      .eq('group_id', groupId)
      .eq('employee_id', employeeId)
      .eq('is_active', true);

    if (error) throw error;
  }

  static async updateMemberMembership(
    groupId: string,
    employeeId: string,
    updates: EmployeeGroupMembershipUpdate
  ): Promise<EmployeeGroupMembership> {
    const { data, error } = await supabase
      .from('employee_group_memberships')
      .update(updates)
      .eq('group_id', groupId)
      .eq('employee_id', employeeId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // ==============================================
  // GROUP LEAVE POLICY ASSIGNMENTS
  // ==============================================

  static async assignLeavePolicyToGroup(
    groupId: string,
    policyId: string,
    assignedBy: string
  ): Promise<GroupLeavePolicyAssignment> {
    const { data, error } = await supabase
      .from('group_leave_policy_assignments')
      .insert({
        group_id: groupId,
        policy_id: policyId,
        assigned_by: assignedBy,
        is_active: true
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async removeLeavePolicyFromGroup(
    groupId: string,
    policyId: string
  ): Promise<void> {
    const { error } = await supabase
      .from('group_leave_policy_assignments')
      .update({ is_active: false })
      .eq('group_id', groupId)
      .eq('policy_id', policyId)
      .eq('is_active', true);

    if (error) throw error;
  }

  static async getGroupAssignedPolicies(groupId: string): Promise<GroupLeavePolicyAssignment[]> {
    const { data, error } = await supabase
      .from('group_leave_policy_assignments')
      .select(`
        *,
        leave_policies (
          id,
          name,
          description,
          is_active
        )
      `)
      .eq('group_id', groupId)
      .eq('is_active', true)
      .order('assigned_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  // ==============================================
  // UTILITY METHODS
  // ==============================================

  static async getActiveEmployeeGroups(companyId: string): Promise<EmployeeGroup[]> {
    const { data, error } = await supabase
      .from('employee_groups')
      .select('*')
      .eq('company_id', companyId)
      .eq('is_active', true)
      .order('name');

    if (error) throw error;
    return data || [];
  }

  static async getEmployeeGroupsByMember(employeeId: string): Promise<EmployeeGroup[]> {
    const { data, error } = await supabase
      .from('employee_group_memberships')
      .select(`
        employee_groups!inner (
          id,
          name,
          description,
          company_id,
          is_active,
          created_at,
          updated_at
        )
      `)
      .eq('employee_id', employeeId)
      .eq('is_active', true);

    if (error) throw error;
    return data?.map(item => item.employee_groups) || [];
  }

  static async getGroupMemberCount(groupId: string): Promise<number> {
    const { count, error } = await supabase
      .from('employee_group_memberships')
      .select('*', { count: 'exact', head: true })
      .eq('group_id', groupId)
      .eq('is_active', true);

    if (error) throw error;
    return count || 0;
  }

  static async bulkAddMembersToGroup(
    groupId: string,
    employeeIds: string[]
  ): Promise<EmployeeGroupMembership[]> {
    const memberships = employeeIds.map(employeeId => ({
      group_id: groupId,
      employee_id: employeeId,
      is_active: true
    }));

    const { data, error } = await supabase
      .from('employee_group_memberships')
      .insert(memberships)
      .select();

    if (error) throw error;
    return data || [];
  }

  static async bulkRemoveMembersFromGroup(
    groupId: string,
    employeeIds: string[]
  ): Promise<void> {
    const { error } = await supabase
      .from('employee_group_memberships')
      .update({ 
        is_active: false,
        left_at: new Date().toISOString()
      })
      .eq('group_id', groupId)
      .in('employee_id', employeeIds)
      .eq('is_active', true);

    if (error) throw error;
  }
}









