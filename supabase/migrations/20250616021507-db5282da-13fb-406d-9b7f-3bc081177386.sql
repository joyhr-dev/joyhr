
-- Create approval workflow configuration table
CREATE TABLE public.approval_workflows (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  workflow_name TEXT NOT NULL,
  request_type TEXT NOT NULL, -- 'location_request', 'time_amendment', 'late_arrival', 'early_departure'
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID NOT NULL
);

-- Create approval workflow steps table (defines the approval chain)
CREATE TABLE public.approval_workflow_steps (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  workflow_id UUID NOT NULL REFERENCES public.approval_workflows(id) ON DELETE CASCADE,
  step_order INTEGER NOT NULL, -- 1, 2, 3... up to 8
  approver_user_id UUID NOT NULL,
  is_required BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create attendance approval requests table
CREATE TABLE public.attendance_approval_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  requester_user_id UUID NOT NULL,
  workflow_id UUID NOT NULL REFERENCES public.approval_workflows(id),
  request_type TEXT NOT NULL,
  request_data JSONB NOT NULL, -- stores the specific request details
  current_step INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'cancelled'
  reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Create individual approval actions table
CREATE TABLE public.approval_actions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID NOT NULL REFERENCES public.attendance_approval_requests(id) ON DELETE CASCADE,
  approver_user_id UUID NOT NULL,
  step_order INTEGER NOT NULL,
  action TEXT NOT NULL, -- 'approved', 'rejected'
  comments TEXT,
  actioned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.approval_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_workflow_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_approval_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_actions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for approval_workflows
CREATE POLICY "Users can view workflows in their company" 
  ON public.approval_workflows 
  FOR SELECT 
  USING (company_id IN (SELECT company_id FROM public.company_users WHERE user_id = auth.uid() AND is_active = true));

CREATE POLICY "Company admins can manage workflows" 
  ON public.approval_workflows 
  FOR ALL 
  USING (company_id IN (
    SELECT cu.company_id 
    FROM public.company_users cu 
    JOIN public.user_roles ur ON ur.user_id = cu.user_id 
    WHERE cu.user_id = auth.uid() 
    AND cu.is_active = true 
    AND ur.role IN ('hr_admin', 'company_admin')
  ));

-- RLS Policies for approval_workflow_steps
CREATE POLICY "Users can view workflow steps in their company" 
  ON public.approval_workflow_steps 
  FOR SELECT 
  USING (workflow_id IN (
    SELECT id FROM public.approval_workflows 
    WHERE company_id IN (SELECT company_id FROM public.company_users WHERE user_id = auth.uid() AND is_active = true)
  ));

CREATE POLICY "Company admins can manage workflow steps" 
  ON public.approval_workflow_steps 
  FOR ALL 
  USING (workflow_id IN (
    SELECT aw.id FROM public.approval_workflows aw
    JOIN public.company_users cu ON cu.company_id = aw.company_id
    JOIN public.user_roles ur ON ur.user_id = cu.user_id 
    WHERE cu.user_id = auth.uid() 
    AND cu.is_active = true 
    AND ur.role IN ('hr_admin', 'company_admin')
  ));

-- RLS Policies for attendance_approval_requests
CREATE POLICY "Users can view requests in their company" 
  ON public.attendance_approval_requests 
  FOR SELECT 
  USING (
    company_id IN (SELECT company_id FROM public.company_users WHERE user_id = auth.uid() AND is_active = true)
    OR requester_user_id = auth.uid()
    OR id IN (
      SELECT aws.workflow_id 
      FROM public.approval_workflow_steps aws 
      WHERE aws.approver_user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create requests" 
  ON public.attendance_approval_requests 
  FOR INSERT 
  WITH CHECK (requester_user_id = auth.uid());

CREATE POLICY "Approvers can update requests" 
  ON public.attendance_approval_requests 
  FOR UPDATE 
  USING (
    id IN (
      SELECT aar.id 
      FROM public.attendance_approval_requests aar
      JOIN public.approval_workflow_steps aws ON aws.workflow_id = aar.workflow_id
      WHERE aws.approver_user_id = auth.uid() AND aws.step_order = aar.current_step
    )
    OR requester_user_id = auth.uid()
  );

-- RLS Policies for approval_actions
CREATE POLICY "Users can view approval actions in their company" 
  ON public.approval_actions 
  FOR SELECT 
  USING (
    request_id IN (
      SELECT id FROM public.attendance_approval_requests 
      WHERE company_id IN (SELECT company_id FROM public.company_users WHERE user_id = auth.uid() AND is_active = true)
    )
  );

CREATE POLICY "Approvers can create approval actions" 
  ON public.approval_actions 
  FOR INSERT 
  WITH CHECK (approver_user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX idx_approval_workflows_company ON public.approval_workflows(company_id);
CREATE INDEX idx_approval_workflow_steps_workflow ON public.approval_workflow_steps(workflow_id);
CREATE INDEX idx_approval_workflow_steps_approver ON public.approval_workflow_steps(approver_user_id);
CREATE INDEX idx_attendance_approval_requests_company ON public.attendance_approval_requests(company_id);
CREATE INDEX idx_attendance_approval_requests_requester ON public.attendance_approval_requests(requester_user_id);
CREATE INDEX idx_attendance_approval_requests_workflow ON public.attendance_approval_requests(workflow_id);
CREATE INDEX idx_approval_actions_request ON public.approval_actions(request_id);
CREATE INDEX idx_approval_actions_approver ON public.approval_actions(approver_user_id);
