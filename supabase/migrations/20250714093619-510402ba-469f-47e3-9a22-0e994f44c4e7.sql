-- Create MTD tax brackets table for 2025
CREATE TABLE public.mtd_tax_brackets_2025 (
  id SERIAL PRIMARY KEY,
  rate_type TEXT NOT NULL, -- 'monthly' or 'annual'
  chargeable_income_min NUMERIC NOT NULL,
  chargeable_income_max NUMERIC, -- NULL for the highest bracket
  tax_rate DECIMAL(5,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.mtd_tax_brackets_2025 ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read tax brackets
CREATE POLICY "Allow read access to MTD tax brackets"
ON public.mtd_tax_brackets_2025 
FOR SELECT 
TO authenticated 
USING (true);

-- Insert 2025 monthly tax brackets (LHDN Schedule 1)
INSERT INTO public.mtd_tax_brackets_2025 (rate_type, chargeable_income_min, chargeable_income_max, tax_rate) VALUES
('monthly', 0, 416.67, 0),
('monthly', 416.68, 1250.00, 1),
('monthly', 1250.01, 2083.33, 3),
('monthly', 2083.34, 2916.67, 8),
('monthly', 2916.68, 4166.67, 13),
('monthly', 4166.68, 5833.33, 21),
('monthly', 5833.34, 8333.33, 24),
('monthly', 8333.34, 16666.67, 24.5),
('monthly', 16666.68, 25000.00, 25),
('monthly', 25000.01, 41666.67, 26),
('monthly', 41666.68, NULL, 30);

-- Insert 2025 annual tax brackets for reference
INSERT INTO public.mtd_tax_brackets_2025 (rate_type, chargeable_income_min, chargeable_income_max, tax_rate) VALUES
('annual', 0, 5000, 0),
('annual', 5001, 15000, 1),
('annual', 15001, 25000, 3),
('annual', 25001, 35000, 8),
('annual', 35001, 50000, 13),
('annual', 50001, 70000, 21),
('annual', 70001, 100000, 24),
('annual', 100001, 200000, 24.5),
('annual', 200001, 300000, 25),
('annual', 300001, 500000, 26),
('annual', 500001, NULL, 30);

-- Clean up orphaned employees (employees without company_id)
UPDATE public.employees 
SET company_id = (
  SELECT id FROM public.companies LIMIT 1
) 
WHERE company_id IS NULL;