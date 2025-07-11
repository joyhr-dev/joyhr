
-- Create SOCSO Category 1 table (applies to EPF categories A, B, C, D)
CREATE TABLE public.socso_category_1 (
  id SERIAL PRIMARY KEY,
  salary_min NUMERIC NOT NULL,
  salary_max NUMERIC,
  employee_contribution NUMERIC DEFAULT 0,
  employer_contribution NUMERIC DEFAULT 0,
  total_contribution NUMERIC DEFAULT 0,
  contribution_type TEXT DEFAULT 'fixed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create SOCSO Category 2 table (applies to EPF category E - Malaysian above 60)
CREATE TABLE public.socso_category_2 (
  id SERIAL PRIMARY KEY,
  salary_min NUMERIC NOT NULL,
  salary_max NUMERIC,
  employee_contribution NUMERIC DEFAULT 0,
  employer_contribution NUMERIC DEFAULT 0,
  total_contribution NUMERIC DEFAULT 0,
  contribution_type TEXT DEFAULT 'fixed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create EIS table (applies to all EPF categories)
CREATE TABLE public.eis_rates (
  id SERIAL PRIMARY KEY,
  salary_min NUMERIC NOT NULL,
  salary_max NUMERIC,
  employee_contribution NUMERIC DEFAULT 0,
  employer_contribution NUMERIC DEFAULT 0,
  total_contribution NUMERIC DEFAULT 0,
  contribution_type TEXT DEFAULT 'fixed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add RLS policies for read access
ALTER TABLE public.socso_category_1 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.socso_category_2 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eis_rates ENABLE ROW LEVEL SECURITY;

-- Allow read access to SOCSO Category 1 table
CREATE POLICY "Allow read access to SOCSO Category 1 table" 
  ON public.socso_category_1 
  FOR SELECT 
  USING (true);

-- Allow read access to SOCSO Category 2 table
CREATE POLICY "Allow read access to SOCSO Category 2 table" 
  ON public.socso_category_2 
  FOR SELECT 
  USING (true);

-- Allow read access to EIS rates table
CREATE POLICY "Allow read access to EIS rates table" 
  ON public.eis_rates 
  FOR SELECT 
  USING (true);
