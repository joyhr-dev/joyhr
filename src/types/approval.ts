
export interface ApprovalWorkflow {
  id: string;
  company_id: string;
  workflow_name: string;
  request_type: 'location_request' | 'time_amendment' | 'late_arrival' | 'early_departure';
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface ApprovalWorkflowStep {
  id: string;
  workflow_id: string;
  step_order: number;
  approver_user_id: string;
  is_required: boolean;
  created_at: string;
}

export interface AttendanceApprovalRequest {
  id: string;
  company_id: string;
  requester_user_id: string;
  workflow_id: string;
  request_type: 'location_request' | 'time_amendment' | 'late_arrival' | 'early_departure';
  request_data: any;
  current_step: number;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  reason?: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
}

export interface ApprovalAction {
  id: string;
  request_id: string;
  approver_user_id: string;
  step_order: number;
  action: 'approved' | 'rejected';
  comments?: string;
  actioned_at: string;
}
