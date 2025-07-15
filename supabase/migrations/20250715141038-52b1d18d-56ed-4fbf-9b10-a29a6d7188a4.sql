
-- Create a configurable tax rate table based on LHDN 2025 tax brackets
CREATE TABLE public.tax_rate_brackets (
  id SERIAL PRIMARY KEY,
  category VARCHAR(10) NOT NULL,
  min_income NUMERIC NOT NULL,
  max_income NUMERIC NULL, -- NULL for the highest bracket (exceeding limit)
  rate_percent NUMERIC NOT NULL,
  fixed_tax_before NUMERIC NOT NULL DEFAULT 0,
  tax_on_excess BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Insert the LHDN 2025 tax brackets from the uploaded image
INSERT INTO public.tax_rate_brackets (category, min_income, max_income, rate_percent, fixed_tax_before, tax_on_excess) VALUES
('A', 0, 5000, 0, 0, false),
('B', 5001, 20000, 1, 0, true),
('C', 20001, 35000, 3, 150, true),
('D', 35001, 50000, 6, 600, true),
('E', 50001, 70000, 11, 1500, true),
('F', 70001, 100000, 19, 3700, true),
('G', 100001, 400000, 25, 9400, true),
('H', 400001, 600000, 26, 84400, true),
('I', 600001, 2000000, 28, 136400, true),
('J', 2000001, NULL, 30, 528400, true);

-- Add RLS policies for the tax rate brackets table
ALTER TABLE public.tax_rate_brackets ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read tax brackets (needed for calculations)
CREATE POLICY "Allow read access to tax rate brackets" 
  ON public.tax_rate_brackets 
  FOR SELECT 
  USING (true);

-- Only HR and company admins can manage tax brackets (for future admin functionality)
CREATE POLICY "HR and Company admins can manage tax brackets" 
  ON public.tax_rate_brackets 
  FOR ALL 
  USING (get_user_role(auth.uid()) = ANY (ARRAY['hr_admin'::app_role, 'company_admin'::app_role]));

-- Add updated_at trigger
CREATE TRIGGER update_tax_rate_brackets_updated_at
  BEFORE UPDATE ON public.tax_rate_brackets
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
