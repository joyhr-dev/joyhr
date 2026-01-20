-- Add missing tables for complete leave management system
-- This migration adds only the tables that don't already exist

-- ==============================================
-- 1. LEAVE POLICIES TABLE
-- ==============================================
CREATE TABLE IF NOT EXISTS public.leave_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    start_date DATE,
    end_date DATE,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT leave_policies_name_check CHECK (char_length(name) >= 1),
    CONSTRAINT leave_policies_date_check CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date)
);

-- ==============================================
-- 2. LEAVE POLICY LEAVE TYPES (Junction Table)
-- ==============================================
CREATE TABLE IF NOT EXISTS public.leave_policy_leave_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_id UUID REFERENCES public.leave_policies(id) ON DELETE CASCADE,
    leave_type_id UUID REFERENCES public.leave_types(id) ON DELETE CASCADE,
    entitlement_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    requires_approval BOOLEAN DEFAULT true,
    notice_period INTEGER DEFAULT 0,
    max_consecutive_days INTEGER,
    can_carry_over BOOLEAN DEFAULT false,
    max_carry_over_days INTEGER,
    is_active_during_probation BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT leave_policy_leave_types_entitlement_check CHECK (entitlement_days >= 0),
    CONSTRAINT leave_policy_leave_types_notice_check CHECK (notice_period >= 0),
    CONSTRAINT leave_policy_leave_types_max_consecutive_check CHECK (max_consecutive_days IS NULL OR max_consecutive_days > 0),
    CONSTRAINT leave_policy_leave_types_carry_over_check CHECK (max_carry_over_days IS NULL OR max_carry_over_days >= 0),
    
    -- Unique constraint to prevent duplicate policy-leave_type combinations
    UNIQUE(policy_id, leave_type_id)
);

-- ==============================================
-- 3. LEAVE POLICY GENERAL SETTINGS
-- ==============================================
CREATE TABLE IF NOT EXISTS public.leave_policy_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_id UUID REFERENCES public.leave_policies(id) ON DELETE CASCADE,
    carry_over_days DECIMAL(5,2) DEFAULT 0,
    notice_period INTEGER DEFAULT 7,
    max_consecutive_days INTEGER DEFAULT 15,
    blackout_dates TEXT[], -- Array of date ranges as strings
    auto_approve_threshold INTEGER DEFAULT 3,
    requires_manager_approval BOOLEAN DEFAULT true,
    requires_hr_approval BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT leave_policy_settings_carry_over_check CHECK (carry_over_days >= 0),
    CONSTRAINT leave_policy_settings_notice_check CHECK (notice_period >= 0),
    CONSTRAINT leave_policy_settings_max_consecutive_check CHECK (max_consecutive_days > 0),
    CONSTRAINT leave_policy_settings_auto_approve_check CHECK (auto_approve_threshold >= 0),
    
    -- One settings record per policy
    UNIQUE(policy_id)
);

-- ==============================================
-- 4. EMPLOYEE GROUPS TABLE
-- ==============================================
CREATE TABLE IF NOT EXISTS public.employee_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT employee_groups_name_check CHECK (char_length(name) >= 1),
    
    -- Unique group name per company
    UNIQUE(company_id, name)
);

-- ==============================================
-- 5. EMPLOYEE GROUP MEMBERSHIPS
-- ==============================================
CREATE TABLE IF NOT EXISTS public.employee_group_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID REFERENCES public.employee_groups(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    left_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    
    -- Constraints
    CONSTRAINT employee_group_memberships_date_check CHECK (left_at IS NULL OR left_at >= joined_at),
    
    -- Unique membership per employee per group
    UNIQUE(group_id, employee_id)
);

-- ==============================================
-- 6. GROUP LEAVE POLICY ASSIGNMENTS
-- ==============================================
CREATE TABLE IF NOT EXISTS public.group_leave_policy_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID REFERENCES public.employee_groups(id) ON DELETE CASCADE,
    policy_id UUID REFERENCES public.leave_policies(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    assigned_by UUID REFERENCES public.profiles(id),
    is_active BOOLEAN DEFAULT true,
    
    -- Unique assignment per group per policy
    UNIQUE(group_id, policy_id)
);

-- ==============================================
-- 7. ADD MISSING COLUMNS TO EXISTING TABLES
-- ==============================================

-- Add is_global column to approval_workflows if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'approval_workflows' 
        AND column_name = 'is_global'
    ) THEN
        ALTER TABLE public.approval_workflows ADD COLUMN is_global BOOLEAN DEFAULT false;
    END IF;
END $$;

-- Add approver_type, approver_id, role columns to approval_workflow_steps if they don't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'approval_workflow_steps' 
        AND column_name = 'approver_type'
    ) THEN
        ALTER TABLE public.approval_workflow_steps ADD COLUMN approver_type VARCHAR(50);
        ALTER TABLE public.approval_workflow_steps ADD COLUMN approver_id UUID REFERENCES public.profiles(id);
        ALTER TABLE public.approval_workflow_steps ADD COLUMN role VARCHAR(100);
        ALTER TABLE public.approval_workflow_steps ADD COLUMN auto_approve_if TEXT;
    END IF;
END $$;

-- ==============================================
-- 8. APPROVAL PROFILES TABLE
-- ==============================================
CREATE TABLE IF NOT EXISTS public.approval_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    group_id UUID REFERENCES public.employee_groups(id) ON DELETE CASCADE,
    workflow_id UUID REFERENCES public.approval_workflows(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT approval_profiles_name_check CHECK (char_length(name) >= 1),
    
    -- Unique profile name per group
    UNIQUE(group_id, name)
);

-- ==============================================
-- 9. UPDATE EXISTING LEAVE REQUESTS TABLE
-- ==============================================

-- Add missing columns to existing leave_requests table
DO $$ 
BEGIN
    -- Add employee_id column if it doesn't exist (alias for user_id)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leave_requests' 
        AND column_name = 'employee_id'
    ) THEN
        ALTER TABLE public.leave_requests ADD COLUMN employee_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE;
        -- Copy user_id to employee_id
        UPDATE public.leave_requests SET employee_id = user_id WHERE employee_id IS NULL;
    END IF;

    -- Add leave_type_id column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leave_requests' 
        AND column_name = 'leave_type_id'
    ) THEN
        ALTER TABLE public.leave_requests ADD COLUMN leave_type_id UUID REFERENCES public.leave_types(id) ON DELETE RESTRICT;
    END IF;

    -- Add policy_id column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leave_requests' 
        AND column_name = 'policy_id'
    ) THEN
        ALTER TABLE public.leave_requests ADD COLUMN policy_id UUID REFERENCES public.leave_policies(id) ON DELETE RESTRICT;
    END IF;

    -- Add total_days column if it doesn't exist (replace days_requested)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leave_requests' 
        AND column_name = 'total_days'
    ) THEN
        ALTER TABLE public.leave_requests ADD COLUMN total_days DECIMAL(5,2);
        -- Copy days_requested to total_days
        UPDATE public.leave_requests SET total_days = days_requested WHERE total_days IS NULL;
    END IF;

    -- Add approval tracking columns if they don't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leave_requests' 
        AND column_name = 'submitted_at'
    ) THEN
        ALTER TABLE public.leave_requests ADD COLUMN submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
        ALTER TABLE public.leave_requests ADD COLUMN approved_at TIMESTAMP WITH TIME ZONE;
        ALTER TABLE public.leave_requests ADD COLUMN rejected_at TIMESTAMP WITH TIME ZONE;
        ALTER TABLE public.leave_requests ADD COLUMN cancelled_at TIMESTAMP WITH TIME ZONE;
        ALTER TABLE public.leave_requests ADD COLUMN approved_by UUID REFERENCES public.profiles(id);
        ALTER TABLE public.leave_requests ADD COLUMN rejected_by UUID REFERENCES public.profiles(id);
        ALTER TABLE public.leave_requests ADD COLUMN cancelled_by UUID REFERENCES public.profiles(id);
        ALTER TABLE public.leave_requests ADD COLUMN rejection_reason TEXT;
    END IF;

    -- Update status to include 'cancelled'
    IF EXISTS (
        SELECT 1 FROM information_schema.check_constraints 
        WHERE constraint_name = 'leave_requests_status_check'
    ) THEN
        ALTER TABLE public.leave_requests DROP CONSTRAINT leave_requests_status_check;
    END IF;
    
    ALTER TABLE public.leave_requests ADD CONSTRAINT leave_requests_status_check 
        CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled'));
END $$;

-- ==============================================
-- 10. LEAVE REQUEST APPROVALS
-- ==============================================
CREATE TABLE IF NOT EXISTS public.leave_request_approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID REFERENCES public.leave_requests(id) ON DELETE CASCADE,
    approver_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    step_order INTEGER NOT NULL,
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    approved_at TIMESTAMP WITH TIME ZONE,
    rejected_at TIMESTAMP WITH TIME ZONE,
    comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT leave_request_approvals_status_check CHECK (status IN ('pending', 'approved', 'rejected')),
    CONSTRAINT leave_request_approvals_approved_check CHECK (
        (status = 'approved' AND approved_at IS NOT NULL) OR
        (status != 'approved')
    ),
    CONSTRAINT leave_request_approvals_rejected_check CHECK (
        (status = 'rejected' AND rejected_at IS NOT NULL) OR
        (status != 'rejected')
    ),
    
    -- Unique approval per request per approver
    UNIQUE(request_id, approver_id)
);

-- ==============================================
-- 11. LEAVE BALANCES TABLE
-- ==============================================
CREATE TABLE IF NOT EXISTS public.leave_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    leave_type_id UUID REFERENCES public.leave_types(id) ON DELETE CASCADE,
    policy_id UUID REFERENCES public.leave_policies(id) ON DELETE CASCADE,
    year INTEGER NOT NULL,
    entitled_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    used_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    carried_over_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    balance_days DECIMAL(5,2) GENERATED ALWAYS AS (entitled_days + carried_over_days - used_days) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT leave_balances_year_check CHECK (year >= 2020 AND year <= 2100),
    CONSTRAINT leave_balances_entitled_check CHECK (entitled_days >= 0),
    CONSTRAINT leave_balances_used_check CHECK (used_days >= 0),
    CONSTRAINT leave_balances_carried_over_check CHECK (carried_over_days >= 0),
    
    -- Unique balance per employee per leave type per year
    UNIQUE(employee_id, leave_type_id, year)
);

-- ==============================================
-- INDEXES FOR PERFORMANCE
-- ==============================================

-- Leave Policies indexes
CREATE INDEX IF NOT EXISTS idx_leave_policies_company_id ON public.leave_policies(company_id);
CREATE INDEX IF NOT EXISTS idx_leave_policies_active ON public.leave_policies(is_active);
CREATE INDEX IF NOT EXISTS idx_leave_policies_dates ON public.leave_policies(start_date, end_date);

-- Leave Policy Leave Types indexes
CREATE INDEX IF NOT EXISTS idx_leave_policy_leave_types_policy_id ON public.leave_policy_leave_types(policy_id);
CREATE INDEX IF NOT EXISTS idx_leave_policy_leave_types_leave_type_id ON public.leave_policy_leave_types(leave_type_id);

-- Employee Groups indexes
CREATE INDEX IF NOT EXISTS idx_employee_groups_company_id ON public.employee_groups(company_id);
CREATE INDEX IF NOT EXISTS idx_employee_groups_active ON public.employee_groups(is_active);

-- Employee Group Memberships indexes
CREATE INDEX IF NOT EXISTS idx_employee_group_memberships_group_id ON public.employee_group_memberships(group_id);
CREATE INDEX IF NOT EXISTS idx_employee_group_memberships_employee_id ON public.employee_group_memberships(employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_group_memberships_active ON public.employee_group_memberships(is_active);

-- Group Leave Policy Assignments indexes
CREATE INDEX IF NOT EXISTS idx_group_leave_policy_assignments_group_id ON public.group_leave_policy_assignments(group_id);
CREATE INDEX IF NOT EXISTS idx_group_leave_policy_assignments_policy_id ON public.group_leave_policy_assignments(policy_id);

-- Approval Workflows indexes (add is_global index if column exists)
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'approval_workflows' 
        AND column_name = 'is_global'
    ) THEN
        CREATE INDEX IF NOT EXISTS idx_approval_workflows_global ON public.approval_workflows(is_global);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_approval_workflows_company_id ON public.approval_workflows(company_id);

-- Approval Workflow Steps indexes
CREATE INDEX IF NOT EXISTS idx_approval_workflow_steps_workflow_id ON public.approval_workflow_steps(workflow_id);
CREATE INDEX IF NOT EXISTS idx_approval_workflow_steps_order ON public.approval_workflow_steps(workflow_id, step_order);

-- Leave Requests indexes (only create if columns exist)
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leave_requests' 
        AND column_name = 'employee_id'
    ) THEN
        CREATE INDEX IF NOT EXISTS idx_leave_requests_employee_id ON public.leave_requests(employee_id);
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leave_requests' 
        AND column_name = 'leave_type_id'
    ) THEN
        CREATE INDEX IF NOT EXISTS idx_leave_requests_leave_type_id ON public.leave_requests(leave_type_id);
    END IF;

    CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON public.leave_requests(status);
    CREATE INDEX IF NOT EXISTS idx_leave_requests_dates ON public.leave_requests(start_date, end_date);

    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leave_requests' 
        AND column_name = 'submitted_at'
    ) THEN
        CREATE INDEX IF NOT EXISTS idx_leave_requests_submitted_at ON public.leave_requests(submitted_at);
    END IF;
END $$;

-- Leave Request Approvals indexes
CREATE INDEX IF NOT EXISTS idx_leave_request_approvals_request_id ON public.leave_request_approvals(request_id);
CREATE INDEX IF NOT EXISTS idx_leave_request_approvals_approver_id ON public.leave_request_approvals(approver_id);
CREATE INDEX IF NOT EXISTS idx_leave_request_approvals_status ON public.leave_request_approvals(status);

-- Leave Balances indexes
CREATE INDEX IF NOT EXISTS idx_leave_balances_employee_id ON public.leave_balances(employee_id);
CREATE INDEX IF NOT EXISTS idx_leave_balances_year ON public.leave_balances(year);
CREATE INDEX IF NOT EXISTS idx_leave_balances_employee_year ON public.leave_balances(employee_id, year);

-- ==============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================

-- Enable RLS on all new tables
ALTER TABLE public.leave_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_policy_leave_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_policy_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_group_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_leave_policy_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_request_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_balances ENABLE ROW LEVEL SECURITY;

-- Leave Policies RLS
CREATE POLICY "Users can view leave policies for their companies" ON public.leave_policies
    FOR SELECT USING (
        company_id IN (
            SELECT company_id FROM public.get_user_companies(auth.uid())
        )
    );

CREATE POLICY "Admins can manage leave policies for their companies" ON public.leave_policies
    FOR ALL USING (
        company_id IN (
            SELECT company_id FROM public.get_user_companies(auth.uid())
        ) AND
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            WHERE ur.user_id = auth.uid() 
            AND ur.company_id = leave_policies.company_id
            AND ur.role IN ('company_admin', 'hr_admin')
        )
    );

-- Employee Groups RLS
CREATE POLICY "Users can view employee groups for their companies" ON public.employee_groups
    FOR SELECT USING (
        company_id IN (
            SELECT company_id FROM public.get_user_companies(auth.uid())
        )
    );

CREATE POLICY "Admins can manage employee groups for their companies" ON public.employee_groups
    FOR ALL USING (
        company_id IN (
            SELECT company_id FROM public.get_user_companies(auth.uid())
        ) AND
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            WHERE ur.user_id = auth.uid() 
            AND ur.company_id = employee_groups.company_id
            AND ur.role IN ('company_admin', 'hr_admin')
        )
    );

-- Leave Requests RLS
CREATE POLICY "Users can view their own leave requests" ON public.leave_requests
    FOR SELECT USING (employee_id = auth.uid());

CREATE POLICY "Users can create their own leave requests" ON public.leave_requests
    FOR INSERT WITH CHECK (employee_id = auth.uid());

CREATE POLICY "Users can update their own pending leave requests" ON public.leave_requests
    FOR UPDATE USING (
        employee_id = auth.uid() AND status = 'pending'
    );

-- Note: Manager hierarchy policy removed as manager_id column doesn't exist in profiles table
-- This can be added later when manager hierarchy is implemented

CREATE POLICY "HR can view all leave requests for their companies" ON public.leave_requests
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            WHERE ur.user_id = auth.uid()
            AND ur.company_id = leave_requests.company_id
            AND ur.role IN ('hr_admin', 'company_admin')
        )
    );

-- Leave Balances RLS
CREATE POLICY "Users can view their own leave balances" ON public.leave_balances
    FOR SELECT USING (employee_id = auth.uid());

CREATE POLICY "HR can view all leave balances for their companies" ON public.leave_balances
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            WHERE ur.user_id = auth.uid()
            AND ur.role IN ('hr_admin', 'company_admin')
        )
    );

-- ==============================================
-- TRIGGERS FOR UPDATED_AT
-- ==============================================

-- Create triggers for all new tables with updated_at
CREATE TRIGGER update_leave_policies_updated_at BEFORE UPDATE ON public.leave_policies FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_leave_policy_leave_types_updated_at BEFORE UPDATE ON public.leave_policy_leave_types FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_leave_policy_settings_updated_at BEFORE UPDATE ON public.leave_policy_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_employee_groups_updated_at BEFORE UPDATE ON public.employee_groups FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_approval_profiles_updated_at BEFORE UPDATE ON public.approval_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_leave_requests_updated_at BEFORE UPDATE ON public.leave_requests FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==============================================
-- COMMENTS FOR DOCUMENTATION
-- ==============================================

COMMENT ON TABLE public.leave_policies IS 'Custom leave policies that can be assigned to employee groups';
COMMENT ON TABLE public.leave_policy_leave_types IS 'Junction table linking leave policies to specific leave types with individual settings';
COMMENT ON TABLE public.leave_policy_settings IS 'General settings for leave policies (carry-over, notice periods, etc.)';
COMMENT ON TABLE public.employee_groups IS 'Employee groups for organizing workforce and applying group-specific policies';
COMMENT ON TABLE public.employee_group_memberships IS 'Membership records for employees in groups';
COMMENT ON TABLE public.group_leave_policy_assignments IS 'Assignments of leave policies to employee groups';
COMMENT ON TABLE public.approval_profiles IS 'Approval profiles linking groups to specific workflows';
COMMENT ON TABLE public.leave_requests IS 'Employee leave requests with approval tracking';
COMMENT ON TABLE public.leave_request_approvals IS 'Individual approval records for leave requests';
COMMENT ON TABLE public.leave_balances IS 'Employee leave balances by type and year';

COMMENT ON COLUMN public.leave_requests.total_days IS 'Total leave days requested (supports 0.5 day increments)';
COMMENT ON COLUMN public.leave_balances.balance_days IS 'Computed column: entitled_days + carried_over_days - used_days';
COMMENT ON COLUMN public.approval_workflows.is_global IS 'True if this workflow applies to all requests by default';
COMMENT ON COLUMN public.approval_workflow_steps.auto_approve_if IS 'Condition for auto-approval (e.g., "days <= 3")';
