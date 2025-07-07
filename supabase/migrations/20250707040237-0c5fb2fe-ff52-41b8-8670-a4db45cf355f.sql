
-- Create payroll runs table to track payroll processing sessions
CREATE TABLE public.payroll_runs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id),
  run_name TEXT NOT NULL,
  pay_period_start DATE NOT NULL,
  pay_period_end DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'confirmed', 'processed')),
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  notes TEXT
);

-- Create payroll entries table for individual employee payroll data
CREATE TABLE public.payroll_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  payroll_run_id UUID NOT NULL REFERENCES public.payroll_runs(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.employees(id),
  basic_salary NUMERIC(12,2) NOT NULL DEFAULT 0,
  commission NUMERIC(12,2) DEFAULT 0,
  bonus NUMERIC(12,2) DEFAULT 0,
  overtime_amount NUMERIC(12,2) DEFAULT 0,
  allowances JSONB DEFAULT '{}',
  deductions JSONB DEFAULT '{}',
  statutory_deductions JSONB DEFAULT '{}',
  custom_columns JSONB DEFAULT '{}',
  gross_pay NUMERIC(12,2) NOT NULL DEFAULT 0,
  net_pay NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create allowance types table for customizable allowances
CREATE TABLE public.allowance_types (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id),
  name TEXT NOT NULL,
  description TEXT,
  is_taxable BOOLEAN DEFAULT true,
  include_in_epf BOOLEAN DEFAULT true,
  include_in_socso BOOLEAN DEFAULT true,
  include_in_eis BOOLEAN DEFAULT true,
  include_in_hrdc BOOLEAN DEFAULT true,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(company_id, name)
);

-- Add statutory information columns to employees table
ALTER TABLE public.employees 
ADD COLUMN epf_rate NUMERIC(5,2) DEFAULT 11.00,
ADD COLUMN socso_category TEXT DEFAULT 'category_1' CHECK (socso_category IN ('category_1', 'category_2', 'category_3')),
ADD COLUMN eis_rate NUMERIC(5,2) DEFAULT 0.20,
ADD COLUMN hrdc_rate NUMERIC(5,2) DEFAULT 1.00,
ADD COLUMN tax_exemption_status TEXT DEFAULT 'resident' CHECK (tax_exemption_status IN ('resident', 'non_resident')),
ADD COLUMN statutory_notes TEXT;

-- Create RLS policies for payroll tables
ALTER TABLE public.payroll_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payroll_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.allowance_types ENABLE ROW LEVEL SECURITY;

-- RLS policies for payroll_runs
CREATE POLICY "Users can manage payroll runs in their companies" 
  ON public.payroll_runs 
  FOR ALL 
  USING (company_id IN (
    SELECT get_user_companies.company_id 
    FROM get_user_companies(auth.uid()) get_user_companies(company_id, role)
  ));

-- RLS policies for payroll_entries
CREATE POLICY "Users can manage payroll entries for their company runs" 
  ON public.payroll_entries 
  FOR ALL 
  USING (payroll_run_id IN (
    SELECT pr.id FROM public.payroll_runs pr 
    WHERE pr.company_id IN (
      SELECT get_user_companies.company_id 
      FROM get_user_companies(auth.uid()) get_user_companies(company_id, role)
    )
  ));

-- RLS policies for allowance_types
CREATE POLICY "Users can manage allowance types in their companies" 
  ON public.allowance_types 
  FOR ALL 
  USING (company_id IN (
    SELECT get_user_companies.company_id 
    FROM get_user_companies(auth.uid()) get_user_companies(company_id, role)
  ));
