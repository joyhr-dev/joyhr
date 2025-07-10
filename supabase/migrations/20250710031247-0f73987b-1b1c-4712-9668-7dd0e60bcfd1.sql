
-- Drop existing EPF tables with problematic names
DROP TABLE IF EXISTS public."Section A_epf_malaysian_below60";
DROP TABLE IF EXISTS public."Section B_epf_nonmalaysian_below60";
DROP TABLE IF EXISTS public."Section C_epf_nonmalaysianPR_above60";
DROP TABLE IF EXISTS public."Section D_epf_nonmalaysian_above60";
DROP TABLE IF EXISTS public."Section E_epf_malaysian_above60";
DROP TABLE IF EXISTS public."test_Section A_epf_malaysian_below60";

-- Create EPF_A: Malaysian employees below 60
CREATE TABLE public.EPF_A (
  id SERIAL PRIMARY KEY,
  salary_min NUMERIC NOT NULL,
  salary_max NUMERIC,
  employee_contribution NUMERIC NOT NULL DEFAULT 0,
  employer_contribution NUMERIC NOT NULL DEFAULT 0,
  total_contribution NUMERIC NOT NULL DEFAULT 0,
  contribution_type TEXT DEFAULT 'fixed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create EPF_B: Non-Malaysian employees below 60
CREATE TABLE public.EPF_B (
  id SERIAL PRIMARY KEY,
  salary_min NUMERIC NOT NULL,
  salary_max NUMERIC,
  employee_contribution NUMERIC NOT NULL DEFAULT 0,
  employer_contribution NUMERIC NOT NULL DEFAULT 0,
  total_contribution NUMERIC NOT NULL DEFAULT 0,
  contribution_type TEXT DEFAULT 'fixed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create EPF_C: Non-Malaysian PR employees above 60
CREATE TABLE public.EPF_C (
  id SERIAL PRIMARY KEY,
  salary_min NUMERIC NOT NULL,
  salary_max NUMERIC,
  employee_contribution NUMERIC NOT NULL DEFAULT 0,
  employer_contribution NUMERIC NOT NULL DEFAULT 0,
  total_contribution NUMERIC NOT NULL DEFAULT 0,
  contribution_type TEXT DEFAULT 'fixed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create EPF_D: Non-Malaysian employees above 60
CREATE TABLE public.EPF_D (
  id SERIAL PRIMARY KEY,
  salary_min NUMERIC NOT NULL,
  salary_max NUMERIC,
  employee_contribution NUMERIC NOT NULL DEFAULT 0,
  employer_contribution NUMERIC NOT NULL DEFAULT 0,
  total_contribution NUMERIC NOT NULL DEFAULT 0,
  contribution_type TEXT DEFAULT 'fixed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create EPF_E: Malaysian employees above 60
CREATE TABLE public.EPF_E (
  id SERIAL PRIMARY KEY,
  salary_min NUMERIC NOT NULL,
  salary_max NUMERIC,
  employee_contribution NUMERIC NOT NULL DEFAULT 0,
  employer_contribution NUMERIC NOT NULL DEFAULT 0,
  total_contribution NUMERIC NOT NULL DEFAULT 0,
  contribution_type TEXT DEFAULT 'fixed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on all EPF tables
ALTER TABLE public.EPF_A ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.EPF_B ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.EPF_C ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.EPF_D ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.EPF_E ENABLE ROW LEVEL SECURITY;

-- Create policies to allow read access to EPF tables (reference data)
CREATE POLICY "Allow read access to EPF_A table" ON public.EPF_A FOR SELECT USING (true);
CREATE POLICY "Allow read access to EPF_B table" ON public.EPF_B FOR SELECT USING (true);
CREATE POLICY "Allow read access to EPF_C table" ON public.EPF_C FOR SELECT USING (true);
CREATE POLICY "Allow read access to EPF_D table" ON public.EPF_D FOR SELECT USING (true);
CREATE POLICY "Allow read access to EPF_E table" ON public.EPF_E FOR SELECT USING (true);

-- Insert some sample data for EPF_A (Malaysian below 60) - First few salary brackets
INSERT INTO public.EPF_A (salary_min, salary_max, employee_contribution, employer_contribution, total_contribution) VALUES
(0.01, 40, 0.01, 0.01, 0.02),
(40.01, 60, 0.01, 0.01, 0.02),
(60.01, 80, 0.01, 0.01, 0.02),
(80.01, 100, 0.01, 0.01, 0.02),
(100.01, 120, 0.01, 0.02, 0.03);

-- Insert some sample data for EPF_E (Malaysian above 60) - First few salary brackets
INSERT INTO public.EPF_E (salary_min, salary_max, employee_contribution, employer_contribution, total_contribution) VALUES
(0.01, 40, 0.00, 0.02, 0.02),
(40.01, 60, 0.00, 0.02, 0.02),
(60.01, 80, 0.00, 0.03, 0.03),
(80.01, 100, 0.00, 0.04, 0.04),
(100.01, 120, 0.00, 0.05, 0.05);
