import { supabase } from '../integrations/supabase/client';
import { Database } from '../integrations/supabase/types';

type ApprovalWorkflow = Database['public']['Tables']['approval_workflows']['Row'];
type ApprovalWorkflowInsert = Database['public']['Tables']['approval_workflows']['Insert'];
type ApprovalWorkflowUpdate = Database['public']['Tables']['approval_workflows']['Update'];

type ApprovalWorkflowStep = Database['public']['Tables']['approval_workflow_steps']['Row'];
type ApprovalWorkflowStepInsert = Database['public']['Tables']['approval_workflow_steps']['Insert'];
type ApprovalWorkflowStepUpdate = Database['public']['Tables']['approval_workflow_steps']['Update'];

type ApprovalProfile = Database['public']['Tables']['approval_profiles']['Row'];
type ApprovalProfileInsert = Database['public']['Tables']['approval_profiles']['Insert'];
type ApprovalProfileUpdate = Database['public']['Tables']['approval_profiles']['Update'];

export interface ApprovalWorkflowWithSteps extends ApprovalWorkflow {
  steps: ApprovalWorkflowStep[];
}

export interface ApprovalProfileWithWorkflow extends ApprovalProfile {
  workflow: ApprovalWorkflowWithSteps;
  group: {
    id: string;
    name: string;
    description: string | null;
  };
}

export class ApprovalWorkflowsService {
  // ==============================================
  // APPROVAL WORKFLOWS CRUD
  // ==============================================

  static async getApprovalWorkflows(companyId: string): Promise<ApprovalWorkflow[]> {
    const { data, error } = await supabase
      .from('approval_workflows')
      .select('*')
      .eq('company_id', companyId)
      .order('name');

    if (error) throw error;
    return data || [];
  }

  static async getApprovalWorkflowWithSteps(workflowId: string): Promise<ApprovalWorkflowWithSteps | null> {
    const { data: workflow, error: workflowError } = await supabase
      .from('approval_workflows')
      .select('*')
      .eq('id', workflowId)
      .single();

    if (workflowError) throw workflowError;
    if (!workflow) return null;

    const { data: steps, error: stepsError } = await supabase
      .from('approval_workflow_steps')
      .select('*')
      .eq('workflow_id', workflowId)
      .order('step_order');

    if (stepsError) throw stepsError;

    return {
      ...workflow,
      steps: steps || []
    };
  }

  static async createApprovalWorkflow(
    workflow: ApprovalWorkflowInsert,
    steps: ApprovalWorkflowStepInsert[]
  ): Promise<ApprovalWorkflowWithSteps> {
    const { data: newWorkflow, error: workflowError } = await supabase
      .from('approval_workflows')
      .insert(workflow)
      .select()
      .single();

    if (workflowError) throw workflowError;

    // Insert steps
    if (steps.length > 0) {
      const stepsWithWorkflowId = steps.map(step => ({
        ...step,
        workflow_id: newWorkflow.id
      }));

      const { error: stepsError } = await supabase
        .from('approval_workflow_steps')
        .insert(stepsWithWorkflowId);

      if (stepsError) throw stepsError;
    }

    // Return the complete workflow with steps
    return this.getApprovalWorkflowWithSteps(newWorkflow.id) as Promise<ApprovalWorkflowWithSteps>;
  }

  static async updateApprovalWorkflow(
    workflowId: string,
    workflow: ApprovalWorkflowUpdate,
    steps: ApprovalWorkflowStepInsert[]
  ): Promise<ApprovalWorkflowWithSteps> {
    // Update workflow
    const { error: workflowError } = await supabase
      .from('approval_workflows')
      .update(workflow)
      .eq('id', workflowId);

    if (workflowError) throw workflowError;

    // Update steps (delete existing and insert new)
    const { error: deleteError } = await supabase
      .from('approval_workflow_steps')
      .delete()
      .eq('workflow_id', workflowId);

    if (deleteError) throw deleteError;

    if (steps.length > 0) {
      const stepsWithWorkflowId = steps.map(step => ({
        ...step,
        workflow_id: workflowId
      }));

      const { error: stepsError } = await supabase
        .from('approval_workflow_steps')
        .insert(stepsWithWorkflowId);

      if (stepsError) throw stepsError;
    }

    // Return the complete workflow with steps
    return this.getApprovalWorkflowWithSteps(workflowId) as Promise<ApprovalWorkflowWithSteps>;
  }

  static async deleteApprovalWorkflow(workflowId: string): Promise<void> {
    const { error } = await supabase
      .from('approval_workflows')
      .delete()
      .eq('id', workflowId);

    if (error) throw error;
  }

  static async toggleApprovalWorkflowStatus(workflowId: string): Promise<ApprovalWorkflow> {
    const { data, error } = await supabase
      .from('approval_workflows')
      .update({ is_active: supabase.sql`NOT is_active` })
      .eq('id', workflowId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // ==============================================
  // APPROVAL WORKFLOW STEPS
  // ==============================================

  static async addStepToWorkflow(
    workflowId: string,
    step: ApprovalWorkflowStepInsert
  ): Promise<ApprovalWorkflowStep> {
    const { data, error } = await supabase
      .from('approval_workflow_steps')
      .insert({
        ...step,
        workflow_id: workflowId
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateWorkflowStep(
    stepId: string,
    updates: ApprovalWorkflowStepUpdate
  ): Promise<ApprovalWorkflowStep> {
    const { data, error } = await supabase
      .from('approval_workflow_steps')
      .update(updates)
      .eq('id', stepId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async removeStepFromWorkflow(stepId: string): Promise<void> {
    const { error } = await supabase
      .from('approval_workflow_steps')
      .delete()
      .eq('id', stepId);

    if (error) throw error;
  }

  static async reorderWorkflowSteps(
    workflowId: string,
    stepOrders: { stepId: string; newOrder: number }[]
  ): Promise<void> {
    for (const { stepId, newOrder } of stepOrders) {
      const { error } = await supabase
        .from('approval_workflow_steps')
        .update({ step_order: newOrder })
        .eq('id', stepId)
        .eq('workflow_id', workflowId);

      if (error) throw error;
    }
  }

  // ==============================================
  // APPROVAL PROFILES
  // ==============================================

  static async getApprovalProfiles(groupId?: string): Promise<ApprovalProfileWithWorkflow[]> {
    let query = supabase
      .from('approval_profiles')
      .select(`
        *,
        approval_workflows (
          id,
          name,
          description,
          is_active,
          is_global,
          created_at,
          updated_at,
          approval_workflow_steps (
            id,
            step_order,
            approver_type,
            approver_id,
            role,
            is_required,
            auto_approve_if,
            created_at
          )
        ),
        employee_groups (
          id,
          name,
          description
        )
      `);

    if (groupId) {
      query = query.eq('group_id', groupId);
    }

    const { data, error } = await query.order('name');

    if (error) throw error;
    return data || [];
  }

  static async getApprovalProfileWithWorkflow(profileId: string): Promise<ApprovalProfileWithWorkflow | null> {
    const { data, error } = await supabase
      .from('approval_profiles')
      .select(`
        *,
        approval_workflows (
          id,
          name,
          description,
          is_active,
          is_global,
          created_at,
          updated_at,
          approval_workflow_steps (
            id,
            step_order,
            approver_type,
            approver_id,
            role,
            is_required,
            auto_approve_if,
            created_at
          )
        ),
        employee_groups (
          id,
          name,
          description
        )
      `)
      .eq('id', profileId)
      .single();

    if (error) throw error;
    return data || null;
  }

  static async createApprovalProfile(profile: ApprovalProfileInsert): Promise<ApprovalProfile> {
    const { data, error } = await supabase
      .from('approval_profiles')
      .insert(profile)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateApprovalProfile(
    profileId: string,
    updates: ApprovalProfileUpdate
  ): Promise<ApprovalProfile> {
    const { data, error } = await supabase
      .from('approval_profiles')
      .update(updates)
      .eq('id', profileId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async deleteApprovalProfile(profileId: string): Promise<void> {
    const { error } = await supabase
      .from('approval_profiles')
      .delete()
      .eq('id', profileId);

    if (error) throw error;
  }

  static async toggleApprovalProfileStatus(profileId: string): Promise<ApprovalProfile> {
    const { data, error } = await supabase
      .from('approval_profiles')
      .update({ is_active: supabase.sql`NOT is_active` })
      .eq('id', profileId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // ==============================================
  // UTILITY METHODS
  // ==============================================

  static async getActiveApprovalWorkflows(companyId: string): Promise<ApprovalWorkflow[]> {
    const { data, error } = await supabase
      .from('approval_workflows')
      .select('*')
      .eq('company_id', companyId)
      .eq('is_active', true)
      .order('name');

    if (error) throw error;
    return data || [];
  }

  static async getGlobalApprovalWorkflow(companyId: string): Promise<ApprovalWorkflow | null> {
    const { data, error } = await supabase
      .from('approval_workflows')
      .select('*')
      .eq('company_id', companyId)
      .eq('is_global', true)
      .eq('is_active', true)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data || null;
  }

  static async getApprovalWorkflowForGroup(groupId: string): Promise<ApprovalWorkflowWithSteps | null> {
    const { data: profile, error: profileError } = await supabase
      .from('approval_profiles')
      .select(`
        approval_workflows (
          id,
          name,
          description,
          is_active,
          is_global,
          created_at,
          updated_at,
          approval_workflow_steps (
            id,
            step_order,
            approver_type,
            approver_id,
            role,
            is_required,
            auto_approve_if,
            created_at
          )
        )
      `)
      .eq('group_id', groupId)
      .eq('is_active', true)
      .single();

    if (profileError && profileError.code !== 'PGRST116') throw profileError;
    if (!profile?.approval_workflows) return null;

    return profile.approval_workflows as ApprovalWorkflowWithSteps;
  }

  static async getApprovalWorkflowForRequest(
    companyId: string,
    groupId?: string
  ): Promise<ApprovalWorkflowWithSteps | null> {
    // First try to get group-specific workflow
    if (groupId) {
      const groupWorkflow = await this.getApprovalWorkflowForGroup(groupId);
      if (groupWorkflow) return groupWorkflow;
    }

    // Fall back to global workflow
    const globalWorkflow = await this.getGlobalApprovalWorkflow(companyId);
    if (globalWorkflow) {
      return this.getApprovalWorkflowWithSteps(globalWorkflow.id);
    }

    return null;
  }
}









