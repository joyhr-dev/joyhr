import { supabase } from '../integrations/supabase/client';
import { Database } from '../integrations/supabase/types';

type LeavePolicy = Database['public']['Tables']['leave_policies']['Row'];
type LeavePolicyInsert = Database['public']['Tables']['leave_policies']['Insert'];
type LeavePolicyUpdate = Database['public']['Tables']['leave_policies']['Update'];

type LeavePolicyLeaveType = Database['public']['Tables']['leave_policy_leave_types']['Row'];
type LeavePolicyLeaveTypeInsert = Database['public']['Tables']['leave_policy_leave_types']['Insert'];
type LeavePolicyLeaveTypeUpdate = Database['public']['Tables']['leave_policy_leave_types']['Update'];

type LeavePolicySettings = Database['public']['Tables']['leave_policy_settings']['Row'];
type LeavePolicySettingsInsert = Database['public']['Tables']['leave_policy_settings']['Insert'];
type LeavePolicySettingsUpdate = Database['public']['Tables']['leave_policy_settings']['Update'];

export interface LeavePolicyWithDetails extends LeavePolicy {
  leave_types: LeavePolicyLeaveType[];
  settings: LeavePolicySettings | null;
}

export class LeavePolicyService {
  // ==============================================
  // LEAVE POLICIES CRUD
  // ==============================================

  static async getLeavePolicies(companyId: string): Promise<LeavePolicy[]> {
    const { data, error } = await supabase
      .from('leave_policies')
      .select('*')
      .eq('company_id', companyId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async getLeavePolicyWithDetails(policyId: string): Promise<LeavePolicyWithDetails | null> {
    const { data: policy, error: policyError } = await supabase
      .from('leave_policies')
      .select('*')
      .eq('id', policyId)
      .single();

    if (policyError) throw policyError;
    if (!policy) return null;

    const { data: leaveTypes, error: leaveTypesError } = await supabase
      .from('leave_policy_leave_types')
      .select(`
        *,
        leave_types (
          id,
          name,
          color,
          is_statutory
        )
      `)
      .eq('policy_id', policyId);

    if (leaveTypesError) throw leaveTypesError;

    const { data: settings, error: settingsError } = await supabase
      .from('leave_policy_settings')
      .select('*')
      .eq('policy_id', policyId)
      .single();

    if (settingsError && settingsError.code !== 'PGRST116') throw settingsError;

    return {
      ...policy,
      leave_types: leaveTypes || [],
      settings: settings || null
    };
  }

  static async createLeavePolicy(
    policy: LeavePolicyInsert,
    leaveTypes: LeavePolicyLeaveTypeInsert[],
    settings: LeavePolicySettingsInsert
  ): Promise<LeavePolicyWithDetails> {
    const { data: newPolicy, error: policyError } = await supabase
      .from('leave_policies')
      .insert(policy)
      .select()
      .single();

    if (policyError) throw policyError;

    // Insert leave types
    if (leaveTypes.length > 0) {
      const leaveTypesWithPolicyId = leaveTypes.map(lt => ({
        ...lt,
        policy_id: newPolicy.id
      }));

      const { error: leaveTypesError } = await supabase
        .from('leave_policy_leave_types')
        .insert(leaveTypesWithPolicyId);

      if (leaveTypesError) throw leaveTypesError;
    }

    // Insert settings
    const { error: settingsError } = await supabase
      .from('leave_policy_settings')
      .insert({
        ...settings,
        policy_id: newPolicy.id
      });

    if (settingsError) throw settingsError;

    // Return the complete policy with details
    return this.getLeavePolicyWithDetails(newPolicy.id) as Promise<LeavePolicyWithDetails>;
  }

  static async updateLeavePolicy(
    policyId: string,
    policy: LeavePolicyUpdate,
    leaveTypes: LeavePolicyLeaveTypeInsert[],
    settings: LeavePolicySettingsUpdate
  ): Promise<LeavePolicyWithDetails> {
    // Update policy
    const { error: policyError } = await supabase
      .from('leave_policies')
      .update(policy)
      .eq('id', policyId);

    if (policyError) throw policyError;

    // Update leave types (delete existing and insert new)
    const { error: deleteError } = await supabase
      .from('leave_policy_leave_types')
      .delete()
      .eq('policy_id', policyId);

    if (deleteError) throw deleteError;

    if (leaveTypes.length > 0) {
      const leaveTypesWithPolicyId = leaveTypes.map(lt => ({
        ...lt,
        policy_id: policyId
      }));

      const { error: leaveTypesError } = await supabase
        .from('leave_policy_leave_types')
        .insert(leaveTypesWithPolicyId);

      if (leaveTypesError) throw leaveTypesError;
    }

    // Update settings
    const { error: settingsError } = await supabase
      .from('leave_policy_settings')
      .upsert({
        ...settings,
        policy_id: policyId
      });

    if (settingsError) throw settingsError;

    // Return the complete policy with details
    return this.getLeavePolicyWithDetails(policyId) as Promise<LeavePolicyWithDetails>;
  }

  static async deleteLeavePolicy(policyId: string): Promise<void> {
    const { error } = await supabase
      .from('leave_policies')
      .delete()
      .eq('id', policyId);

    if (error) throw error;
  }

  static async toggleLeavePolicyStatus(policyId: string): Promise<LeavePolicy> {
    const { data: policy, error } = await supabase
      .from('leave_policies')
      .update({ is_active: supabase.sql`NOT is_active` })
      .eq('id', policyId)
      .select()
      .single();

    if (error) throw error;
    return policy;
  }

  // ==============================================
  // LEAVE POLICY LEAVE TYPES
  // ==============================================

  static async addLeaveTypeToPolicy(
    policyId: string,
    leaveType: LeavePolicyLeaveTypeInsert
  ): Promise<LeavePolicyLeaveType> {
    const { data, error } = await supabase
      .from('leave_policy_leave_types')
      .insert({
        ...leaveType,
        policy_id: policyId
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateLeaveTypeInPolicy(
    policyId: string,
    leaveTypeId: string,
    updates: LeavePolicyLeaveTypeUpdate
  ): Promise<LeavePolicyLeaveType> {
    const { data, error } = await supabase
      .from('leave_policy_leave_types')
      .update(updates)
      .eq('policy_id', policyId)
      .eq('leave_type_id', leaveTypeId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async removeLeaveTypeFromPolicy(
    policyId: string,
    leaveTypeId: string
  ): Promise<void> {
    const { error } = await supabase
      .from('leave_policy_leave_types')
      .delete()
      .eq('policy_id', policyId)
      .eq('leave_type_id', leaveTypeId);

    if (error) throw error;
  }

  // ==============================================
  // LEAVE POLICY SETTINGS
  // ==============================================

  static async updateLeavePolicySettings(
    policyId: string,
    settings: LeavePolicySettingsUpdate
  ): Promise<LeavePolicySettings> {
    const { data, error } = await supabase
      .from('leave_policy_settings')
      .upsert({
        ...settings,
        policy_id: policyId
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // ==============================================
  // UTILITY METHODS
  // ==============================================

  static async getActiveLeavePolicies(companyId: string): Promise<LeavePolicy[]> {
    const { data, error } = await supabase
      .from('leave_policies')
      .select('*')
      .eq('company_id', companyId)
      .eq('is_active', true)
      .order('name');

    if (error) throw error;
    return data || [];
  }

  static async getLeavePoliciesByDateRange(
    companyId: string,
    startDate: Date,
    endDate: Date
  ): Promise<LeavePolicy[]> {
    const { data, error } = await supabase
      .from('leave_policies')
      .select('*')
      .eq('company_id', companyId)
      .eq('is_active', true)
      .or(`start_date.is.null,start_date.lte.${endDate.toISOString().split('T')[0]}`)
      .or(`end_date.is.null,end_date.gte.${startDate.toISOString().split('T')[0]}`)
      .order('name');

    if (error) throw error;
    return data || [];
  }
}









