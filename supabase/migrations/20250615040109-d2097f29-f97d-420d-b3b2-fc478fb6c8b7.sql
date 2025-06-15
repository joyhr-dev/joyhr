
-- Create companies table
CREATE TABLE public.companies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  postcode TEXT,
  country TEXT DEFAULT 'Malaysia',
  phone TEXT,
  email TEXT,
  website TEXT,
  registration_number TEXT,
  tax_number TEXT,
  logo_url TEXT,
  settings JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create company_users table to link users to companies with roles
CREATE TABLE public.company_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL DEFAULT 'employee',
  is_active BOOLEAN DEFAULT true,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id),
  UNIQUE(company_id, user_id)
);

-- Add company_id to existing tables
ALTER TABLE public.employees ADD COLUMN company_id UUID REFERENCES public.companies(id);
ALTER TABLE public.attendance_records ADD COLUMN company_id UUID REFERENCES public.companies(id);
ALTER TABLE public.leave_requests ADD COLUMN company_id UUID REFERENCES public.companies(id);
ALTER TABLE public.employee_training ADD COLUMN company_id UUID REFERENCES public.companies(id);
ALTER TABLE public.employee_work_experience ADD COLUMN company_id UUID REFERENCES public.companies(id);
ALTER TABLE public.employee_skills ADD COLUMN company_id UUID REFERENCES public.companies(id);
ALTER TABLE public.employee_notes ADD COLUMN company_id UUID REFERENCES public.companies(id);
ALTER TABLE public.employee_activity_log ADD COLUMN company_id UUID REFERENCES public.companies(id);
ALTER TABLE public.employee_credentials ADD COLUMN company_id UUID REFERENCES public.companies(id);

-- Enable RLS on new tables
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_users ENABLE ROW LEVEL SECURITY;

-- Create function to get user's companies
CREATE OR REPLACE FUNCTION public.get_user_companies(check_user_id UUID)
RETURNS TABLE(company_id UUID, role TEXT)
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT cu.company_id, cu.role 
  FROM public.company_users cu 
  WHERE cu.user_id = check_user_id AND cu.is_active = true;
$$;

-- Create function to check if user has access to company
CREATE OR REPLACE FUNCTION public.user_has_company_access(check_user_id UUID, check_company_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.company_users 
    WHERE user_id = check_user_id 
    AND company_id = check_company_id 
    AND is_active = true
  );
$$;

-- RLS Policies for companies
CREATE POLICY "Users can view companies they belong to" ON public.companies
  FOR SELECT USING (
    id IN (SELECT company_id FROM public.get_user_companies(auth.uid()))
  );

CREATE POLICY "Company admins can update their companies" ON public.companies
  FOR UPDATE USING (
    id IN (
      SELECT company_id FROM public.get_user_companies(auth.uid()) 
      WHERE role IN ('company_admin', 'hr_admin')
    )
  );

CREATE POLICY "Authenticated users can create companies" ON public.companies
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- RLS Policies for company_users
CREATE POLICY "Users can view their company memberships" ON public.company_users
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Company admins can manage company users" ON public.company_users
  FOR ALL USING (
    company_id IN (
      SELECT company_id FROM public.get_user_companies(auth.uid()) 
      WHERE role IN ('company_admin', 'hr_admin')
    )
  );

-- Update existing RLS policies to include company isolation
DROP POLICY IF EXISTS "HR and company admins can manage employees" ON public.employees;
DROP POLICY IF EXISTS "Allow authenticated users to insert employees" ON public.employees;

CREATE POLICY "Users can manage employees in their companies" ON public.employees
  FOR ALL USING (
    company_id IN (SELECT company_id FROM public.get_user_companies(auth.uid()))
  );

-- Update attendance records policies
CREATE POLICY "Users can access attendance in their companies" ON public.attendance_records
  FOR ALL USING (
    company_id IN (SELECT company_id FROM public.get_user_companies(auth.uid()))
  );

-- Update leave requests policies  
CREATE POLICY "Users can access leave requests in their companies" ON public.leave_requests
  FOR ALL USING (
    company_id IN (SELECT company_id FROM public.get_user_companies(auth.uid()))
  );

-- Update employee training policies
CREATE POLICY "Users can access training in their companies" ON public.employee_training
  FOR ALL USING (
    company_id IN (SELECT company_id FROM public.get_user_companies(auth.uid()))
  );

-- Update employee work experience policies
CREATE POLICY "Users can access work experience in their companies" ON public.employee_work_experience
  FOR ALL USING (
    company_id IN (SELECT company_id FROM public.get_user_companies(auth.uid()))
  );

-- Update employee skills policies
CREATE POLICY "Users can access skills in their companies" ON public.employee_skills
  FOR ALL USING (
    company_id IN (SELECT company_id FROM public.get_user_companies(auth.uid()))
  );

-- Update employee notes policies
CREATE POLICY "Users can access notes in their companies" ON public.employee_notes
  FOR ALL USING (
    company_id IN (SELECT company_id FROM public.get_user_companies(auth.uid()))
  );

-- Update employee activity log policies
CREATE POLICY "Users can access activity logs in their companies" ON public.employee_activity_log
  FOR ALL USING (
    company_id IN (SELECT company_id FROM public.get_user_companies(auth.uid()))
  );

-- Update employee credentials policies
CREATE POLICY "Users can access credentials in their companies" ON public.employee_credentials
  FOR ALL USING (
    company_id IN (SELECT company_id FROM public.get_user_companies(auth.uid()))
  );
