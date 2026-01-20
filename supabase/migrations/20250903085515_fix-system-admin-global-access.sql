-- Fix System Administrator Global Access
-- This migration ensures system admin users have global access to all companies
-- and removes any "System Administration" company that was incorrectly created

-- First, remove any "System Administration" company that might exist
DELETE FROM public.companies 
WHERE name = 'System Administration' OR name ILIKE '%system administration%';

-- Remove any company_users entries for system admin users
-- System admin users should not be tied to specific companies
DELETE FROM public.company_users 
WHERE user_id IN (
  SELECT user_id FROM public.user_roles WHERE role = 'system_admin'
);

-- Create a function to check if user is system admin
CREATE OR REPLACE FUNCTION public.is_system_admin(check_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = check_user_id 
    AND role = 'system_admin'
  );
$$;

-- Update RLS policies to allow system admin access to all companies
DROP POLICY IF EXISTS "Users can view companies they belong to" ON public.companies;
CREATE POLICY "Users can view companies they belong to" ON public.companies
  FOR SELECT USING (
    id IN (SELECT company_id FROM public.get_user_companies(auth.uid()))
    OR public.is_system_admin(auth.uid())
  );

-- Update RLS policies to allow system admin to manage all companies
DROP POLICY IF EXISTS "Company admins can update their companies" ON public.companies;
CREATE POLICY "Company admins can update their companies" ON public.companies
  FOR UPDATE USING (
    id IN (
      SELECT company_id FROM public.get_user_companies(auth.uid()) 
      WHERE role IN ('company_admin', 'hr_admin')
    )
    OR public.is_system_admin(auth.uid())
  );

-- Update RLS policies to allow system admin to manage all company_users
DROP POLICY IF EXISTS "Company admins can manage company users" ON public.company_users;
CREATE POLICY "Company admins can manage company users" ON public.company_users
  FOR ALL USING (
    company_id IN (
      SELECT company_id FROM public.get_user_companies(auth.uid()) 
      WHERE role IN ('company_admin', 'hr_admin')
    )
    OR public.is_system_admin(auth.uid())
  );

-- Update profiles RLS to allow system admin to view all profiles
DROP POLICY IF EXISTS "HR and company admins can view all profiles" ON public.profiles;
CREATE POLICY "HR and company admins can view all profiles" ON public.profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role IN ('hr_admin', 'company_admin')
    )
    OR public.is_system_admin(auth.uid())
  );

-- Update user_roles RLS to allow system admin to view all user roles
DROP POLICY IF EXISTS "System admin can manage all user roles" ON public.user_roles;
CREATE POLICY "System admin can manage all user roles" ON public.user_roles
  FOR ALL USING (
    public.is_system_admin(auth.uid())
  );

-- Create a function to get all companies for system admin
CREATE OR REPLACE FUNCTION public.get_system_admin_companies()
RETURNS TABLE(company_id UUID, role TEXT)
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT id as company_id, 'system_admin' as role
  FROM public.companies;
$$;

-- Update the get_user_companies function to include system admin access
CREATE OR REPLACE FUNCTION public.get_user_companies(check_user_id UUID)
RETURNS TABLE(company_id UUID, role TEXT)
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT cu.company_id, cu.role 
  FROM public.company_users cu 
  WHERE cu.user_id = check_user_id AND cu.is_active = true
  UNION ALL
  SELECT * FROM public.get_system_admin_companies()
  WHERE public.is_system_admin(check_user_id);
$$;
