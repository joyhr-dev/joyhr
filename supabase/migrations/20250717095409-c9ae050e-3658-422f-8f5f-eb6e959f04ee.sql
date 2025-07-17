
-- Create a table to track year-to-date financial data for employees
CREATE TABLE IF NOT EXISTS public.employee_ytd_tracking (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL,
  year INTEGER NOT NULL,
  ytd_income NUMERIC DEFAULT 0,
  ytd_epf_employee NUMERIC DEFAULT 0,
  ytd_epf_employer NUMERIC DEFAULT 0,
  ytd_mtd NUMERIC DEFAULT 0,
  ytd_zakat NUMERIC DEFAULT 0,
  months_worked INTEGER DEFAULT 0,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  company_id UUID,
  UNIQUE(employee_id, year)
);

-- Add RLS policies for the YTD tracking table
ALTER TABLE public.employee_ytd_tracking ENABLE ROW LEVEL SECURITY;

-- Policy for users to manage YTD tracking in their companies
CREATE POLICY "Users can manage YTD tracking in their companies" 
  ON public.employee_ytd_tracking 
  FOR ALL 
  USING (
    company_id IN (
      SELECT company_id 
      FROM get_user_companies(auth.uid())
    )
  );

-- Add foreign key constraint to employees table
ALTER TABLE public.employee_ytd_tracking 
ADD CONSTRAINT fk_employee_ytd_tracking_employee_id 
FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE CASCADE;

-- Add foreign key constraint to companies table
ALTER TABLE public.employee_ytd_tracking 
ADD CONSTRAINT fk_employee_ytd_tracking_company_id 
FOREIGN KEY (company_id) REFERENCES public.companies(id) ON DELETE CASCADE;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_employee_ytd_tracking_employee_year 
ON public.employee_ytd_tracking(employee_id, year);

-- Create a function to get or create YTD tracking record
CREATE OR REPLACE FUNCTION get_or_create_ytd_tracking(
  p_employee_id UUID,
  p_year INTEGER,
  p_company_id UUID
) RETURNS UUID AS $$
DECLARE
  tracking_id UUID;
BEGIN
  -- Try to get existing record
  SELECT id INTO tracking_id
  FROM public.employee_ytd_tracking
  WHERE employee_id = p_employee_id AND year = p_year;
  
  -- If not found, create new record
  IF tracking_id IS NULL THEN
    INSERT INTO public.employee_ytd_tracking (employee_id, year, company_id)
    VALUES (p_employee_id, p_year, p_company_id)
    RETURNING id INTO tracking_id;
  END IF;
  
  RETURN tracking_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
