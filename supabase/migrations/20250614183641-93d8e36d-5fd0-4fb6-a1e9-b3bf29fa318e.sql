
-- Create a table for employee records
CREATE TABLE public.employees (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id TEXT UNIQUE,
  full_name TEXT NOT NULL,
  ic_number TEXT,
  passport_number TEXT,
  date_of_birth DATE,
  gender TEXT,
  nationality TEXT DEFAULT 'Malaysian',
  marital_status TEXT,
  race TEXT,
  religion TEXT,
  job_title TEXT NOT NULL,
  department TEXT NOT NULL,
  start_date DATE NOT NULL,
  employment_type TEXT DEFAULT 'Permanent',
  probation_period INTEGER DEFAULT 3,
  reporting_manager TEXT,
  work_location TEXT,
  epf_number TEXT,
  socso_number TEXT,
  eis_number TEXT,
  tax_number TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  postcode TEXT,
  phone TEXT,
  email TEXT,
  emergency_contact_name TEXT,
  emergency_contact_relation TEXT,
  emergency_contact_phone TEXT,
  bank_name TEXT,
  account_number TEXT,
  basic_salary DECIMAL(10,2),
  allowances DECIMAL(10,2),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;

-- Create policy for HR admins and company admins to manage employees
CREATE POLICY "HR and company admins can manage employees" 
  ON public.employees 
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role IN ('hr_admin', 'company_admin')
    )
  );

-- Create policy for employees to view their own record
CREATE POLICY "Employees can view their own record" 
  ON public.employees 
  FOR SELECT 
  USING (
    employee_id IN (
      SELECT employee_id FROM public.profiles 
      WHERE id = auth.uid()
    )
  );
