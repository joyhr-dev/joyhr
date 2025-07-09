
-- Create new test EPF table for Malaysian below 60
CREATE TABLE public."test_Section A_epf_malaysian_below60" (
  salary_min NUMERIC,
  salary_max NUMERIC,
  employee_contribution NUMERIC,
  employer_contribution NUMERIC,
  total_contribution NUMERIC,
  contribution_type TEXT DEFAULT 'fixed'
);

-- Enable RLS (though not strictly needed for EPF lookup tables)
ALTER TABLE public."test_Section A_epf_malaysian_below60" ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow read access to all users (EPF tables are reference data)
CREATE POLICY "Allow read access to EPF test table" 
  ON public."test_Section A_epf_malaysian_below60" 
  FOR SELECT 
  USING (true);
