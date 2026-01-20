-- Fix system admin role to work without company_id
-- Create a separate table for system admin roles

-- Create a separate table for system admin roles
CREATE TABLE IF NOT EXISTS public.system_admin_roles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add the default system admin to system_admin_roles table
INSERT INTO public.system_admin_roles (user_id, is_active, created_at, updated_at)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  true,
  NOW(),
  NOW()
) ON CONFLICT (user_id) DO UPDATE SET 
  is_active = true,
  updated_at = NOW();

-- Create RLS policies for system_admin_roles table
ALTER TABLE public.system_admin_roles ENABLE ROW LEVEL SECURITY;

-- System admins can manage system admin roles
CREATE POLICY "System admins can manage system admin roles" ON public.system_admin_roles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.system_admin_roles 
      WHERE user_id = auth.uid() 
      AND is_active = true
    )
  );

-- Update the handle_new_user function to handle system_admin properly
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  company_id_to_link UUID;
  company_code_to_link TEXT;
  employee_id_to_link UUID;
BEGIN
  -- Insert into profiles table
  INSERT INTO public.profiles (id, email, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'first_name',
    NEW.raw_user_meta_data->>'last_name'
  );
  
  -- Check if this is a system admin user
  IF NEW.raw_user_meta_data->>'role' = 'system_admin' THEN
    -- Assign system_admin role to separate table
    INSERT INTO public.system_admin_roles (user_id)
    VALUES (NEW.id);
  ELSE
    -- Assign default employee role (link to sample company)
    INSERT INTO public.user_roles (user_id, company_id, role)
    VALUES (NEW.id, (SELECT id FROM public.companies WHERE code = 'SAMPLE001' LIMIT 1), 'employee');
  END IF;

  -- Link user to company if company_code is provided (only for non-system-admin users)
  company_code_to_link := NEW.raw_user_meta_data->>'company_code';
  IF company_code_to_link IS NOT NULL AND NEW.raw_user_meta_data->>'role' != 'system_admin' THEN
    SELECT id INTO company_id_to_link FROM public.companies WHERE code = company_code_to_link;
    IF company_id_to_link IS NOT NULL THEN
      INSERT INTO public.company_users (company_id, user_id, role)
      VALUES (company_id_to_link, NEW.id, 'employee');
    END IF;
  END IF;
  
  -- Link profile to employee record if employee_id is provided
  employee_id_to_link := (NEW.raw_user_meta_data->>'employee_id')::UUID;
  IF employee_id_to_link IS NOT NULL THEN
    -- Update the profile with the employee_id
    UPDATE public.profiles
    SET employee_id = employee_id_to_link
    WHERE id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Update RLS policies to use system_admin_roles table
DROP POLICY IF EXISTS "System admins can view all companies" ON public.companies;
CREATE POLICY "System admins can view all companies" ON public.companies
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.system_admin_roles 
      WHERE user_id = auth.uid() 
      AND is_active = true
    )
  );

DROP POLICY IF EXISTS "System admins can create companies" ON public.companies;
CREATE POLICY "System admins can create companies" ON public.companies
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.system_admin_roles 
      WHERE user_id = auth.uid() 
      AND is_active = true
    )
  );

DROP POLICY IF EXISTS "System admins can update all companies" ON public.companies;
CREATE POLICY "System admins can update all companies" ON public.companies
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.system_admin_roles 
      WHERE user_id = auth.uid() 
      AND is_active = true
    )
  );

DROP POLICY IF EXISTS "System admins can delete companies" ON public.companies;
CREATE POLICY "System admins can delete companies" ON public.companies
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.system_admin_roles 
      WHERE user_id = auth.uid() 
      AND is_active = true
    )
  );

DROP POLICY IF EXISTS "System admins can manage all company users" ON public.company_users;
CREATE POLICY "System admins can manage all company users" ON public.company_users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.system_admin_roles 
      WHERE user_id = auth.uid() 
      AND is_active = true
    )
  );

DROP POLICY IF EXISTS "System admins can manage all user roles" ON public.user_roles;
CREATE POLICY "System admins can manage all user roles" ON public.user_roles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.system_admin_roles 
      WHERE user_id = auth.uid() 
      AND is_active = true
    )
  );

DROP POLICY IF EXISTS "System admins can access all employees" ON public.employees;
CREATE POLICY "System admins can access all employees" ON public.employees
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.system_admin_roles 
      WHERE user_id = auth.uid() 
      AND is_active = true
    )
  );

DROP POLICY IF EXISTS "System admins can access all leave requests" ON public.leave_requests;
CREATE POLICY "System admins can access all leave requests" ON public.leave_requests
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.system_admin_roles 
      WHERE user_id = auth.uid() 
      AND is_active = true
    )
  );

DROP POLICY IF EXISTS "System admins can access all attendance records" ON public.attendance_records;
CREATE POLICY "System admins can access all attendance records" ON public.attendance_records
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.system_admin_roles 
      WHERE user_id = auth.uid() 
      AND is_active = true
    )
  );

DROP POLICY IF EXISTS "System admins can access all notifications" ON public.notifications;
CREATE POLICY "System admins can access all notifications" ON public.notifications
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.system_admin_roles 
      WHERE user_id = auth.uid() 
      AND is_active = true
    )
  );
