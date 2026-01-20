-- Fix RLS policy for leave requests to allow HR to create requests for employees
-- This migration adds a policy that allows HR and company admins to insert leave requests for employees in their company

-- Drop the restrictive policy that only allows users to insert their own requests
DROP POLICY IF EXISTS "Users can insert own leave requests" ON public.leave_requests;

-- Create new policy that allows HR and company admins to insert leave requests for employees in their company
CREATE POLICY "HR and company admins can insert leave requests for employees" ON public.leave_requests
  FOR INSERT WITH CHECK (
    -- Allow users to insert their own requests
    auth.uid() = user_id
    OR
    -- Allow HR and company admins to insert requests for employees in their company
    (
      public.get_user_role(auth.uid()) IN ('hr_admin', 'company_admin')
      AND
      company_id IN (SELECT company_id FROM public.get_user_companies(auth.uid()))
    )
  );

-- Keep the existing policies for viewing and updating
-- The "Users can access leave requests in their companies" policy already handles SELECT and UPDATE


