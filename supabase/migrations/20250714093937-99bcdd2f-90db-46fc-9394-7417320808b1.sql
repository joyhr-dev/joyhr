-- Clean up orphaned or dummy employees
DELETE FROM public.employees WHERE full_name = 'Test Employee 1';

-- Add MTD fields to employees table if they don't exist
ALTER TABLE public.employees 
ADD COLUMN IF NOT EXISTS current_month_mtd NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS year_to_date_mtd NUMERIC DEFAULT 0;

-- Add MTD fields to payroll_entries table if they don't exist  
ALTER TABLE public.payroll_entries
ADD COLUMN IF NOT EXISTS mtd_deduction NUMERIC DEFAULT 0;