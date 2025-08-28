-- Simple migration to create employee_allowances table
-- This avoids conflicts with existing policies

-- Create employee_allowances table if it doesn't exist
CREATE TABLE IF NOT EXISTS employee_allowances (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  allowance_type_id UUID NOT NULL REFERENCES allowance_types(id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  is_active BOOLEAN DEFAULT true,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(employee_id, allowance_type_id, effective_date)
);

-- Enable RLS
ALTER TABLE employee_allowances ENABLE ROW LEVEL SECURITY;

-- Create RLS policy
CREATE POLICY "Users can manage employee allowances in their companies" 
ON employee_allowances 
FOR ALL 
USING (company_id IN (
  SELECT company_id 
  FROM get_user_companies(auth.uid())
));

-- Create basic indexes for performance
CREATE INDEX IF NOT EXISTS idx_employee_allowances_employee_id ON employee_allowances(employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_allowances_company_id ON employee_allowances(company_id);
CREATE INDEX IF NOT EXISTS idx_employee_allowances_type_id ON employee_allowances(allowance_type_id);
CREATE INDEX IF NOT EXISTS idx_employee_allowances_active ON employee_allowances(is_active) WHERE is_active = true;
