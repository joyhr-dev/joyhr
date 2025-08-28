-- Create employee groups tables
-- This migration creates the necessary tables for managing employee groups with policy inheritance

-- Employee groups table
CREATE TABLE IF NOT EXISTS public.employee_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100) DEFAULT 'Custom',
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Group members table
CREATE TABLE IF NOT EXISTS public.employee_group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.employee_groups(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  role VARCHAR(100) DEFAULT 'member', -- 'member', 'leader', 'admin'
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(group_id, employee_id)
);

-- Group policies table with inheritance system
CREATE TABLE IF NOT EXISTS public.employee_group_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.employee_groups(id) ON DELETE CASCADE,
  policy_type VARCHAR(100) NOT NULL, -- 'leave', 'attendance', 'working_hours', 'payroll'
  policy_inheritance VARCHAR(50) NOT NULL DEFAULT 'global', -- 'global', 'custom', 'override'
  global_policy_id UUID, -- Reference to company global policy (if applicable)
  custom_policy_id UUID, -- Reference to custom policy (if custom/override)
  override_value JSONB, -- Specific override values (if override)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(group_id, policy_type)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_employee_groups_company_id ON public.employee_groups(company_id);
CREATE INDEX IF NOT EXISTS idx_employee_groups_created_by ON public.employee_groups(created_by);
CREATE INDEX IF NOT EXISTS idx_employee_group_members_group_id ON public.employee_group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_employee_group_members_employee_id ON public.employee_group_members(employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_group_policies_group_id ON public.employee_group_policies(group_id);
CREATE INDEX IF NOT EXISTS idx_employee_group_policies_policy_type ON public.employee_group_policies(policy_type);

-- Enable Row Level Security (RLS)
ALTER TABLE public.employee_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_group_policies ENABLE ROW LEVEL SECURITY;

-- RLS Policies for employee_groups
CREATE POLICY "Users can view groups in their company" ON public.employee_groups
  FOR SELECT USING (
    company_id IN (
      SELECT company_id FROM public.company_users 
      WHERE user_id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY "Admins can create groups in their company" ON public.employee_groups
  FOR INSERT WITH CHECK (
    company_id IN (
      SELECT company_id FROM public.company_users 
      WHERE user_id = auth.uid() AND is_active = true AND role IN ('company_admin', 'hr_admin')
    )
  );

CREATE POLICY "Admins can update groups in their company" ON public.employee_groups
  FOR UPDATE USING (
    company_id IN (
      SELECT company_id FROM public.company_users 
      WHERE user_id = auth.uid() AND is_active = true AND role IN ('company_admin', 'hr_admin')
    )
  );

CREATE POLICY "Admins can delete groups in their company" ON public.employee_groups
  FOR DELETE USING (
    company_id IN (
      SELECT company_id FROM public.company_users 
      WHERE user_id = auth.uid() AND is_active = true AND role IN ('company_admin', 'hr_admin')
    )
  );

-- RLS Policies for employee_group_members
CREATE POLICY "Users can view group members in their company" ON public.employee_group_members
  FOR SELECT USING (
    group_id IN (
      SELECT id FROM public.employee_groups 
      WHERE company_id IN (
        SELECT company_id FROM public.company_users 
        WHERE user_id = auth.uid() AND is_active = true
      )
    )
  );

CREATE POLICY "Admins can manage group members in their company" ON public.employee_group_members
  FOR ALL USING (
    group_id IN (
      SELECT id FROM public.employee_groups 
      WHERE company_id IN (
        SELECT company_id FROM public.company_users 
        WHERE user_id = auth.uid() AND is_active = true AND role IN ('company_admin', 'hr_admin')
      )
    )
  );

-- RLS Policies for employee_group_policies
CREATE POLICY "Users can view group policies in their company" ON public.employee_group_policies
  FOR SELECT USING (
    group_id IN (
      SELECT id FROM public.employee_groups 
      WHERE company_id IN (
        SELECT company_id FROM public.company_users 
        WHERE user_id = auth.uid() AND is_active = true
      )
    )
  );

CREATE POLICY "Admins can manage group policies in their company" ON public.employee_group_policies
  FOR ALL USING (
    group_id IN (
      SELECT id FROM public.employee_groups 
      WHERE company_id IN (
        SELECT company_id FROM public.company_users 
        WHERE user_id = auth.uid() AND is_active = true AND role IN ('company_admin', 'hr_admin')
      )
    )
  );

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_employee_groups_updated_at 
  BEFORE UPDATE ON public.employee_groups 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employee_group_policies_updated_at 
  BEFORE UPDATE ON public.employee_group_policies 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data for testing (optional)
-- INSERT INTO public.employee_groups (company_id, name, description, category, created_by) 
-- VALUES 
--   ('your-company-id', 'Engineering Team', 'Software development team', 'Department', 'your-user-id'),
--   ('your-company-id', 'HR Team', 'Human resources team', 'Department', 'your-user-id');
