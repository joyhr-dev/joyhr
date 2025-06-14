
-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "HR and company admins can manage employees" ON public.employees;

-- Create a more permissive policy for HR and company admins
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

-- Create a separate policy to allow any authenticated user to insert employees
-- This is useful for onboarding scenarios where users might not have roles assigned yet
CREATE POLICY "Allow authenticated users to insert employees" 
  ON public.employees 
  FOR INSERT 
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);
