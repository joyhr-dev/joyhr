-- Create tax_brackets table for MTD calculations
CREATE TABLE public.tax_brackets (
  id SERIAL PRIMARY KEY,
  category VARCHAR(10) NOT NULL,
  min_income DECIMAL(15,2) NOT NULL,
  max_income DECIMAL(15,2) NULL,
  base_tax DECIMAL(15,2) NOT NULL DEFAULT 0,
  rate DECIMAL(5,2) NOT NULL,
  excess_over DECIMAL(15,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add RLS policies for tax_brackets table
ALTER TABLE public.tax_brackets ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read tax brackets
CREATE POLICY "Users can read tax brackets" 
ON public.tax_brackets 
FOR SELECT 
USING (true);

-- Only admins can manage tax brackets
CREATE POLICY "Admins can manage tax brackets" 
ON public.tax_brackets 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles 
  WHERE user_id = auth.uid() 
  AND role IN ('hr_admin', 'company_admin')
));

-- Add index for performance
CREATE INDEX idx_tax_brackets_income_range ON public.tax_brackets (min_income, max_income);

-- Add trigger for updating updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_tax_brackets_updated_at
    BEFORE UPDATE ON public.tax_brackets
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();