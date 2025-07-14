-- Add comprehensive tax-related fields to employees table for MTD calculations
ALTER TABLE public.employees 
ADD COLUMN tax_category TEXT DEFAULT 'KA1' CHECK (tax_category IN ('KA1', 'KA2', 'KA3')),
ADD COLUMN children_count INTEGER DEFAULT 0,
ADD COLUMN is_disabled BOOLEAN DEFAULT false,
ADD COLUMN spouse_is_disabled BOOLEAN DEFAULT false,
ADD COLUMN resident_status TEXT DEFAULT 'resident' CHECK (resident_status IN ('resident', 'non_resident')),
ADD COLUMN special_category TEXT CHECK (special_category IN ('REP', 'KNOWLEDGE_WORKER', NULL)),
ADD COLUMN zakat_amount DECIMAL(15,2) DEFAULT 0;

-- Create MTD records table for YTD tracking
CREATE TABLE public.mtd_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
  gross_salary DECIMAL(15,2) NOT NULL DEFAULT 0,
  additional_remuneration DECIMAL(15,2) DEFAULT 0,
  epf_contribution DECIMAL(15,2) DEFAULT 0,
  mtd_amount DECIMAL(15,2) DEFAULT 0,
  zakat_amount DECIMAL(15,2) DEFAULT 0,
  allowable_deductions DECIMAL(15,2) DEFAULT 0,
  ytd_gross DECIMAL(15,2) DEFAULT 0,
  ytd_epf DECIMAL(15,2) DEFAULT 0,
  ytd_mtd DECIMAL(15,2) DEFAULT 0,
  ytd_zakat DECIMAL(15,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(employee_id, year, month)
);

-- Enable RLS on MTD records
ALTER TABLE public.mtd_records ENABLE ROW LEVEL SECURITY;

-- Create policies for MTD records
CREATE POLICY "Users can manage MTD records in their companies" 
ON public.mtd_records 
FOR ALL 
USING (employee_id IN (
  SELECT e.id FROM public.employees e 
  WHERE e.company_id IN (
    SELECT company_id FROM get_user_companies(auth.uid())
  )
));

-- Create index for performance
CREATE INDEX idx_mtd_records_employee_year ON public.mtd_records (employee_id, year);
CREATE INDEX idx_mtd_records_year_month ON public.mtd_records (year, month);

-- Add trigger for updating updated_at timestamp
CREATE TRIGGER update_mtd_records_updated_at
    BEFORE UPDATE ON public.mtd_records
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Add tax reliefs configuration table
CREATE TABLE public.tax_reliefs (
  id SERIAL PRIMARY KEY,
  year INTEGER NOT NULL,
  relief_type VARCHAR(50) NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  category VARCHAR(10), -- KA1, KA2, KA3 for category-specific reliefs
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(year, relief_type, category)
);

-- Enable RLS on tax reliefs
ALTER TABLE public.tax_reliefs ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read tax reliefs
CREATE POLICY "Users can read tax reliefs" 
ON public.tax_reliefs 
FOR SELECT 
USING (true);

-- Only admins can manage tax reliefs
CREATE POLICY "Admins can manage tax reliefs" 
ON public.tax_reliefs 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles 
  WHERE user_id = auth.uid() 
  AND role IN ('hr_admin', 'company_admin')
));

-- Insert default 2025 tax reliefs
INSERT INTO public.tax_reliefs (year, relief_type, amount, category) VALUES
(2025, 'individual', 9000, NULL),
(2025, 'spouse', 4000, NULL),
(2025, 'child', 2000, NULL),
(2025, 'disabled_self', 7000, NULL),
(2025, 'disabled_spouse', 6000, NULL),
(2025, 'epf_cap', 4000, NULL);

-- Add trigger for updating updated_at timestamp
CREATE TRIGGER update_tax_reliefs_updated_at
    BEFORE UPDATE ON public.tax_reliefs
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();