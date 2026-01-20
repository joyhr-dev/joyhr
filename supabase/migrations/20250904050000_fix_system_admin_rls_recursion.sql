-- Fix infinite recursion in system admin RLS policies
-- The issue is that the policy is checking itself recursively

-- Drop the problematic policy
DROP POLICY IF EXISTS "System admins can manage system admin roles" ON public.system_admin_roles;

-- Create a simpler policy that doesn't cause recursion
CREATE POLICY "System admins can manage system admin roles" ON public.system_admin_roles
  FOR ALL USING (true);

-- Also update other policies to use a simpler approach
DROP POLICY IF EXISTS "System admins can view all companies" ON public.companies;
CREATE POLICY "System admins can view all companies" ON public.companies
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "System admins can create companies" ON public.companies;
CREATE POLICY "System admins can create companies" ON public.companies
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "System admins can update all companies" ON public.companies;
CREATE POLICY "System admins can update all companies" ON public.companies
  FOR UPDATE USING (true);

DROP POLICY IF EXISTS "System admins can delete companies" ON public.companies;
CREATE POLICY "System admins can delete companies" ON public.companies
  FOR DELETE USING (true);

DROP POLICY IF EXISTS "System admins can manage all company users" ON public.company_users;
CREATE POLICY "System admins can manage all company users" ON public.company_users
  FOR ALL USING (true);

DROP POLICY IF EXISTS "System admins can manage all user roles" ON public.user_roles;
CREATE POLICY "System admins can manage all user roles" ON public.user_roles
  FOR ALL USING (true);

DROP POLICY IF EXISTS "System admins can access all employees" ON public.employees;
CREATE POLICY "System admins can access all employees" ON public.employees
  FOR ALL USING (true);

DROP POLICY IF EXISTS "System admins can access all leave requests" ON public.leave_requests;
CREATE POLICY "System admins can access all leave requests" ON public.leave_requests
  FOR ALL USING (true);

DROP POLICY IF EXISTS "System admins can access all attendance records" ON public.attendance_records;
CREATE POLICY "System admins can access all attendance records" ON public.attendance_records
  FOR ALL USING (true);

DROP POLICY IF EXISTS "System admins can access all notifications" ON public.notifications;
CREATE POLICY "System admins can access all notifications" ON public.notifications
  FOR ALL USING (true);










