-- Create leave_types table for storing leave type configurations
CREATE TABLE IF NOT EXISTS public.leave_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  default_days INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_statutory BOOLEAN NOT NULL DEFAULT false,
  category TEXT NOT NULL CHECK (category IN ('annual', 'sick', 'personal', 'maternity', 'paternity', 'compassionate', 'study', 'other')),
  color TEXT NOT NULL DEFAULT '#3b82f6',
  requires_approval BOOLEAN NOT NULL DEFAULT true,
  auto_approve_days INTEGER DEFAULT 0,
  notice_period INTEGER DEFAULT 0,
  max_consecutive_days INTEGER DEFAULT 0,
  can_carry_over BOOLEAN NOT NULL DEFAULT false,
  max_carry_over_days INTEGER DEFAULT 0,
  
  -- Enhanced fields
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_to DATE,
  allow_manual_override BOOLEAN NOT NULL DEFAULT true,
  override_reason TEXT,
  
  -- Service-based progression
  service_progression JSONB NOT NULL DEFAULT '[]',
  base_entitlement INTEGER NOT NULL DEFAULT 14,
  max_entitlement INTEGER NOT NULL DEFAULT 30,
  
  -- Yearly reset options
  yearly_reset_type TEXT NOT NULL DEFAULT 'full_reset' CHECK (yearly_reset_type IN ('full_reset', 'service_based')),
  reset_date TEXT DEFAULT '01-01',
  is_active_during_probation BOOLEAN NOT NULL DEFAULT false,
  
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_leave_types_company_id ON public.leave_types(company_id);
CREATE INDEX IF NOT EXISTS idx_leave_types_category ON public.leave_types(category);
CREATE INDEX IF NOT EXISTS idx_leave_types_is_active ON public.leave_types(is_active);
CREATE INDEX IF NOT EXISTS idx_leave_types_is_statutory ON public.leave_types(is_statutory);

-- Enable Row Level Security
ALTER TABLE public.leave_types ENABLE ROW LEVEL SECURITY;

-- RLS Policies for leave_types
CREATE POLICY "Users can view leave types in their companies" ON public.leave_types
  FOR SELECT USING (
    company_id IN (
      SELECT company_id FROM public.get_user_companies(auth.uid())
    )
  );

CREATE POLICY "HR and Company admins can manage leave types" ON public.leave_types
  FOR ALL USING (
    company_id IN (
      SELECT company_id FROM public.get_user_companies(auth.uid())
      WHERE role IN ('company_admin', 'hr_admin')
    )
  );

-- System admins can access all leave types
CREATE POLICY "System admins can access all leave types" ON public.leave_types
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.get_user_companies(auth.uid())
      WHERE role = 'system_admin'
    )
  );

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_leave_types_updated_at 
  BEFORE UPDATE ON public.leave_types 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();
