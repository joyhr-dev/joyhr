-- Fix company access for top-level admins
-- This migration allows authenticated users to create companies and manage them

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can view companies they belong to" ON public.companies;

-- Create new policies for companies table
CREATE POLICY "Users can view all companies" ON public.companies
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create companies" ON public.companies
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Company owners can update their company" ON public.companies
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.company_users 
      WHERE user_id = auth.uid() 
      AND company_id = companies.id 
      AND role IN ('hr_admin', 'admin')
    )
  );

-- Fix user_roles policies to allow company creation
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can update their own roles" ON public.user_roles;

CREATE POLICY "Users can view all user roles" ON public.user_roles
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create user roles" ON public.user_roles
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own roles" ON public.user_roles
  FOR UPDATE USING (auth.uid() = user_id);

-- Fix company_users policies
DROP POLICY IF EXISTS "Users can view company users" ON public.company_users;
DROP POLICY IF EXISTS "Authenticated users can create company users" ON public.company_users;
DROP POLICY IF EXISTS "Company admins can update company users" ON public.company_users;

CREATE POLICY "Users can view company users" ON public.company_users
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create company users" ON public.company_users
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Company admins can update company users" ON public.company_users
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.company_users 
      WHERE user_id = auth.uid() 
      AND company_id = company_users.company_id 
      AND role IN ('hr_admin', 'admin')
    )
  );
