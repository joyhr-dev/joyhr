
-- Add missing fields to employees table for Python calculator payload
ALTER TABLE employees 
ADD COLUMN IF NOT EXISTS monthly_allowance numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS voluntary_epf numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS ytd_levy numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS current_month_levy numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS children_studying_8k integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS disabled_children integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS disabled_children_studying integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS ytd_additional_reliefs numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS current_additional_reliefs numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS current_additional_income numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS current_bik numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS ytd_socso numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS current_month_socso numeric DEFAULT 0;

-- Create a new table for tracking additional relief details
CREATE TABLE IF NOT EXISTS employee_additional_reliefs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL,
  company_id UUID NOT NULL,
  year INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM NOW()),
  relief_type TEXT NOT NULL,
  relief_amount NUMERIC NOT NULL DEFAULT 0,
  relief_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add RLS policies for employee_additional_reliefs
ALTER TABLE employee_additional_reliefs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage additional reliefs in their companies" 
ON employee_additional_reliefs 
FOR ALL 
USING (company_id IN (
  SELECT get_user_companies.company_id
  FROM get_user_companies(auth.uid())
));

-- Create a table for tracking levy payments
CREATE TABLE IF NOT EXISTS employee_levy_tracking (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL,
  company_id UUID NOT NULL,
  year INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM NOW()),
  levy_type TEXT NOT NULL,
  levy_amount NUMERIC NOT NULL DEFAULT 0,
  levy_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add RLS policies for employee_levy_tracking
ALTER TABLE employee_levy_tracking ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage levy tracking in their companies" 
ON employee_levy_tracking 
FOR ALL 
USING (company_id IN (
  SELECT get_user_companies.company_id
  FROM get_user_companies(auth.uid())
));

-- Create a table for tracking individual employee allowances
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

-- Add RLS policies for employee_allowances
ALTER TABLE employee_allowances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage employee allowances in their companies" 
ON employee_allowances 
FOR ALL 
USING (company_id IN (
  SELECT get_user_companies.company_id
  FROM get_user_companies(auth.uid())
));

-- Create indexes for better performance
CREATE INDEX idx_employee_allowances_employee_id ON employee_allowances(employee_id);
CREATE INDEX idx_employee_allowances_company_id ON employee_allowances(company_id);
CREATE INDEX idx_employee_allowances_type_id ON employee_allowances(allowance_type_id);
CREATE INDEX idx_employee_allowances_effective_date ON employee_allowances(effective_date);
CREATE INDEX idx_employee_allowances_active ON employee_allowances(is_active) WHERE is_active = true;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_employee_additional_reliefs_employee_year ON employee_additional_reliefs(employee_id, year);
CREATE INDEX IF NOT EXISTS idx_employee_levy_tracking_employee_year ON employee_levy_tracking(employee_id, year);

-- Create trigger for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_employee_additional_reliefs_updated_at BEFORE UPDATE ON employee_additional_reliefs FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_employee_levy_tracking_updated_at BEFORE UPDATE ON employee_levy_tracking FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
