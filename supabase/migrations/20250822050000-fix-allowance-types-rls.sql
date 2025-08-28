-- Fix broken RLS policy for allowance_types table
-- The original policy has incorrect syntax that prevents data access

-- Drop the broken policy
DROP POLICY IF EXISTS "Users can manage allowance types in their companies" ON public.allowance_types;

-- Create the corrected policy
CREATE POLICY "Users can manage allowance types in their companies" 
  ON public.allowance_types 
  FOR ALL 
  USING (company_id IN (
    SELECT company_id 
    FROM get_user_companies(auth.uid())
  ));

-- Also fix the payroll_runs policy which has the same issue
DROP POLICY IF EXISTS "Users can manage payroll runs in their companies" ON public.payroll_runs;

CREATE POLICY "Users can manage payroll runs in their companies" 
  ON public.payroll_runs 
  FOR ALL 
  USING (company_id IN (
    SELECT company_id 
    FROM get_user_companies(auth.uid())
  ));

-- And fix the payroll_entries policy
DROP POLICY IF EXISTS "Users can manage payroll entries for their company runs" ON public.payroll_entries;

CREATE POLICY "Users can manage payroll entries for their company runs" 
  ON public.payroll_entries 
  FOR ALL 
  USING (payroll_run_id IN (
    SELECT pr.id FROM public.payroll_runs pr 
    WHERE pr.company_id IN (
      SELECT company_id 
      FROM get_user_companies(auth.uid())
    )
  ));
