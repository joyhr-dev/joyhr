-- Create System Admin role with highest privileges
-- This role has access to create companies and manage the entire system

-- Add system_admin role to user_roles table if it doesn't exist
-- First, let's create a function to check and add the role if needed
CREATE OR REPLACE FUNCTION public.ensure_system_admin_role()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check if system_admin role exists in user_roles for the current user
  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = auth.uid() 
    AND role = 'system_admin'
  ) THEN
    -- Add system_admin role to current user
    INSERT INTO public.user_roles (user_id, role, is_active)
    VALUES (auth.uid(), 'system_admin', true)
    ON CONFLICT (user_id) DO UPDATE SET 
      role = 'system_admin',
      is_active = true;
  END IF;
END;
$$;

-- Create RLS policies for system_admin role
-- System admins can view all companies
CREATE POLICY "System admins can view all companies" ON public.companies
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'system_admin' 
      AND is_active = true
    )
  );

-- System admins can create companies
CREATE POLICY "System admins can create companies" ON public.companies
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'system_admin' 
      AND is_active = true
    )
  );

-- System admins can update all companies
CREATE POLICY "System admins can update all companies" ON public.companies
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'system_admin' 
      AND is_active = true
    )
  );

-- System admins can delete companies
CREATE POLICY "System admins can delete companies" ON public.companies
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'system_admin' 
      AND is_active = true
    )
  );

-- System admins can manage all company_users
CREATE POLICY "System admins can manage all company users" ON public.company_users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'system_admin' 
      AND is_active = true
    )
  );

-- System admins can manage all user_roles
CREATE POLICY "System admins can manage all user roles" ON public.user_roles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'system_admin' 
      AND ur.is_active = true
    )
  );

-- System admins can access all employees
CREATE POLICY "System admins can access all employees" ON public.employees
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'system_admin' 
      AND is_active = true
    )
  );

-- System admins can access all leave_requests
CREATE POLICY "System admins can access all leave requests" ON public.leave_requests
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'system_admin' 
      AND is_active = true
    )
  );

-- System admins can access all attendance_records
CREATE POLICY "System admins can access all attendance records" ON public.attendance_records
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'system_admin' 
      AND is_active = true
    )
  );

-- System admins can access all notifications
CREATE POLICY "System admins can access all notifications" ON public.notifications
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'system_admin' 
      AND is_active = true
    )
  );












