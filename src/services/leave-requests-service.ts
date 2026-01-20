import { supabase } from '../integrations/supabase/client';
import { Database } from '../integrations/supabase/types';

type LeaveRequest = Database['public']['Tables']['leave_requests']['Row'];
type LeaveRequestInsert = Database['public']['Tables']['leave_requests']['Insert'];
type LeaveRequestUpdate = Database['public']['Tables']['leave_requests']['Update'];

type LeaveRequestApproval = Database['public']['Tables']['leave_request_approvals']['Row'];
type LeaveRequestApprovalInsert = Database['public']['Tables']['leave_request_approvals']['Insert'];
type LeaveRequestApprovalUpdate = Database['public']['Tables']['leave_request_approvals']['Update'];

type LeaveBalance = Database['public']['Tables']['leave_balances']['Row'];
type LeaveBalanceInsert = Database['public']['Tables']['leave_balances']['Insert'];
type LeaveBalanceUpdate = Database['public']['Tables']['leave_balances']['Update'];

export interface LeaveRequestWithDetails extends LeaveRequest {
  leave_type: {
    id: string;
    name: string;
    color: string;
    is_statutory: boolean;
  };
  policy: {
    id: string;
    name: string;
    description: string | null;
  } | null;
  employee: {
    id: string;
    first_name: string | null;
    last_name: string | null;
    email: string;
  };
  approvals: LeaveRequestApproval[];
}

export interface LeaveBalanceWithDetails extends LeaveBalance {
  leave_type: {
    id: string;
    name: string;
    color: string;
    is_statutory: boolean;
  };
  policy: {
    id: string;
    name: string;
    description: string | null;
  } | null;
}

export class LeaveRequestsService {
  // ==============================================
  // LEAVE REQUESTS CRUD
  // ==============================================

  static async getLeaveRequests(
    companyId?: string,
    employeeId?: string,
    status?: string
  ): Promise<LeaveRequestWithDetails[]> {
    let query = supabase
      .from('leave_requests')
      .select(`
        *,
        leave_types (
          id,
          name,
          color,
          is_statutory
        ),
        leave_policies (
          id,
          name,
          description
        ),
        profiles!leave_requests_employee_id_fkey (
          id,
          first_name,
          last_name,
          email
        ),
        leave_request_approvals (
          id,
          approver_id,
          step_order,
          status,
          approved_at,
          rejected_at,
          comments,
          created_at
        )
      `);

    if (companyId) {
      query = query.eq('company_id', companyId);
    }

    if (employeeId) {
      query = query.eq('employee_id', employeeId);
    }

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query.order('submitted_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async getLeaveRequestWithDetails(requestId: string): Promise<LeaveRequestWithDetails | null> {
    const { data, error } = await supabase
      .from('leave_requests')
      .select(`
        *,
        leave_types (
          id,
          name,
          color,
          is_statutory
        ),
        leave_policies (
          id,
          name,
          description
        ),
        profiles!leave_requests_employee_id_fkey (
          id,
          first_name,
          last_name,
          email
        ),
        leave_request_approvals (
          id,
          approver_id,
          step_order,
          status,
          approved_at,
          rejected_at,
          comments,
          created_at
        )
      `)
      .eq('id', requestId)
      .single();

    if (error) throw error;
    return data || null;
  }

  static async createLeaveRequest(request: LeaveRequestInsert): Promise<LeaveRequestWithDetails> {
    const { data, error } = await supabase
      .from('leave_requests')
      .insert(request)
      .select(`
        *,
        leave_types (
          id,
          name,
          color,
          is_statutory
        ),
        leave_policies (
          id,
          name,
          description
        ),
        profiles!leave_requests_employee_id_fkey (
          id,
          first_name,
          last_name,
          email
        ),
        leave_request_approvals (
          id,
          approver_id,
          step_order,
          status,
          approved_at,
          rejected_at,
          comments,
          created_at
        )
      `)
      .single();

    if (error) throw error;
    return data;
  }

  static async updateLeaveRequest(
    requestId: string,
    updates: LeaveRequestUpdate
  ): Promise<LeaveRequestWithDetails> {
    const { data, error } = await supabase
      .from('leave_requests')
      .update(updates)
      .eq('id', requestId)
      .select(`
        *,
        leave_types (
          id,
          name,
          color,
          is_statutory
        ),
        leave_policies (
          id,
          name,
          description
        ),
        profiles!leave_requests_employee_id_fkey (
          id,
          first_name,
          last_name,
          email
        ),
        leave_request_approvals (
          id,
          approver_id,
          step_order,
          status,
          approved_at,
          rejected_at,
          comments,
          created_at
        )
      `)
      .single();

    if (error) throw error;
    return data;
  }

  static async deleteLeaveRequest(requestId: string): Promise<void> {
    const { error } = await supabase
      .from('leave_requests')
      .delete()
      .eq('id', requestId);

    if (error) throw error;
  }

  static async cancelLeaveRequest(
    requestId: string,
    cancelledBy: string,
    reason?: string
  ): Promise<LeaveRequestWithDetails> {
    const updates: LeaveRequestUpdate = {
      status: 'cancelled',
      cancelled_at: new Date().toISOString(),
      cancelled_by: cancelledBy,
      rejection_reason: reason
    };

    return this.updateLeaveRequest(requestId, updates);
  }

  // ==============================================
  // LEAVE REQUEST APPROVALS
  // ==============================================

  static async approveLeaveRequest(
    requestId: string,
    approverId: string,
    comments?: string
  ): Promise<LeaveRequestApproval> {
    const { data, error } = await supabase
      .from('leave_request_approvals')
      .update({
        status: 'approved',
        approved_at: new Date().toISOString(),
        comments
      })
      .eq('request_id', requestId)
      .eq('approver_id', approverId)
      .eq('status', 'pending')
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async rejectLeaveRequest(
    requestId: string,
    approverId: string,
    comments?: string
  ): Promise<LeaveRequestApproval> {
    const { data, error } = await supabase
      .from('leave_request_approvals')
      .update({
        status: 'rejected',
        rejected_at: new Date().toISOString(),
        comments
      })
      .eq('request_id', requestId)
      .eq('approver_id', approverId)
      .eq('status', 'pending')
      .select()
      .single();

    if (error) throw error;

    // Also update the main request status
    await this.updateLeaveRequest(requestId, {
      status: 'rejected',
      rejected_at: new Date().toISOString(),
      rejected_by: approverId,
      rejection_reason: comments
    });

    return data;
  }

  static async createApprovalWorkflow(
    requestId: string,
    workflowSteps: { approverId: string; stepOrder: number }[]
  ): Promise<LeaveRequestApproval[]> {
    const approvals = workflowSteps.map(step => ({
      request_id: requestId,
      approver_id: step.approverId,
      step_order: step.stepOrder,
      status: 'pending' as const
    }));

    const { data, error } = await supabase
      .from('leave_request_approvals')
      .insert(approvals)
      .select();

    if (error) throw error;
    return data || [];
  }

  static async getPendingApprovalsForUser(userId: string): Promise<LeaveRequestWithDetails[]> {
    const { data, error } = await supabase
      .from('leave_request_approvals')
      .select(`
        leave_requests!inner (
          *,
          leave_types (
            id,
            name,
            color,
            is_statutory
          ),
          leave_policies (
            id,
            name,
            description
          ),
          profiles!leave_requests_employee_id_fkey (
            id,
            first_name,
            last_name,
            email
          ),
          leave_request_approvals (
            id,
            approver_id,
            step_order,
            status,
            approved_at,
            rejected_at,
            comments,
            created_at
          )
        )
      `)
      .eq('approver_id', userId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data?.map(item => item.leave_requests) || [];
  }

  // ==============================================
  // LEAVE BALANCES
  // ==============================================

  static async getLeaveBalances(
    employeeId: string,
    year?: number
  ): Promise<LeaveBalanceWithDetails[]> {
    let query = supabase
      .from('leave_balances')
      .select(`
        *,
        leave_types (
          id,
          name,
          color,
          is_statutory
        ),
        leave_policies (
          id,
          name,
          description
        )
      `)
      .eq('employee_id', employeeId);

    if (year) {
      query = query.eq('year', year);
    }

    const { data, error } = await query.order('year', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async getLeaveBalance(
    employeeId: string,
    leaveTypeId: string,
    year: number
  ): Promise<LeaveBalanceWithDetails | null> {
    const { data, error } = await supabase
      .from('leave_balances')
      .select(`
        *,
        leave_types (
          id,
          name,
          color,
          is_statutory
        ),
        leave_policies (
          id,
          name,
          description
        )
      `)
      .eq('employee_id', employeeId)
      .eq('leave_type_id', leaveTypeId)
      .eq('year', year)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data || null;
  }

  static async createLeaveBalance(balance: LeaveBalanceInsert): Promise<LeaveBalance> {
    const { data, error } = await supabase
      .from('leave_balances')
      .insert(balance)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateLeaveBalance(
    balanceId: string,
    updates: LeaveBalanceUpdate
  ): Promise<LeaveBalance> {
    const { data, error } = await supabase
      .from('leave_balances')
      .update(updates)
      .eq('id', balanceId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateLeaveBalanceByEmployee(
    employeeId: string,
    leaveTypeId: string,
    year: number,
    updates: Partial<LeaveBalanceUpdate>
  ): Promise<LeaveBalance> {
    const { data, error } = await supabase
      .from('leave_balances')
      .update(updates)
      .eq('employee_id', employeeId)
      .eq('leave_type_id', leaveTypeId)
      .eq('year', year)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async deductLeaveBalance(
    employeeId: string,
    leaveTypeId: string,
    year: number,
    days: number
  ): Promise<LeaveBalance> {
    const { data, error } = await supabase
      .from('leave_balances')
      .update({
        used_days: supabase.sql`used_days + ${days}`
      })
      .eq('employee_id', employeeId)
      .eq('leave_type_id', leaveTypeId)
      .eq('year', year)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async addLeaveBalance(
    employeeId: string,
    leaveTypeId: string,
    year: number,
    days: number
  ): Promise<LeaveBalance> {
    const { data, error } = await supabase
      .from('leave_balances')
      .update({
        used_days: supabase.sql`used_days - ${days}`
      })
      .eq('employee_id', employeeId)
      .eq('leave_type_id', leaveTypeId)
      .eq('year', year)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // ==============================================
  // UTILITY METHODS
  // ==============================================

  static async getLeaveRequestsByDateRange(
    companyId: string,
    startDate: Date,
    endDate: Date
  ): Promise<LeaveRequestWithDetails[]> {
    const { data, error } = await supabase
      .from('leave_requests')
      .select(`
        *,
        leave_types (
          id,
          name,
          color,
          is_statutory
        ),
        leave_policies (
          id,
          name,
          description
        ),
        profiles!leave_requests_employee_id_fkey (
          id,
          first_name,
          last_name,
          email
        ),
        leave_request_approvals (
          id,
          approver_id,
          step_order,
          status,
          approved_at,
          rejected_at,
          comments,
          created_at
        )
      `)
      .eq('company_id', companyId)
      .gte('start_date', startDate.toISOString().split('T')[0])
      .lte('end_date', endDate.toISOString().split('T')[0])
      .order('start_date');

    if (error) throw error;
    return data || [];
  }

  static async getLeaveRequestsByStatus(
    companyId: string,
    status: string
  ): Promise<LeaveRequestWithDetails[]> {
    return this.getLeaveRequests(companyId, undefined, status);
  }

  static async getEmployeeLeaveHistory(
    employeeId: string,
    limit: number = 50
  ): Promise<LeaveRequestWithDetails[]> {
    const { data, error } = await supabase
      .from('leave_requests')
      .select(`
        *,
        leave_types (
          id,
          name,
          color,
          is_statutory
        ),
        leave_policies (
          id,
          name,
          description
        ),
        profiles!leave_requests_employee_id_fkey (
          id,
          first_name,
          last_name,
          email
        ),
        leave_request_approvals (
          id,
          approver_id,
          step_order,
          status,
          approved_at,
          rejected_at,
          comments,
          created_at
        )
      `)
      .eq('employee_id', employeeId)
      .order('submitted_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  static async calculateLeaveDays(
    startDate: Date,
    endDate: Date,
    includeWeekends: boolean = false
  ): Promise<number> {
    const timeDiff = endDate.getTime() - startDate.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // +1 to include both start and end dates

    if (!includeWeekends) {
      // Calculate working days (exclude weekends)
      let workingDays = 0;
      const currentDate = new Date(startDate);
      
      while (currentDate <= endDate) {
        const dayOfWeek = currentDate.getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday (0) or Saturday (6)
          workingDays++;
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      return workingDays;
    }

    return daysDiff;
  }
}









