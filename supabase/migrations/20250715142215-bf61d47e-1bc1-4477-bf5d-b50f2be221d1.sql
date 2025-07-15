
-- Add MTD-related fields to the employees table
ALTER TABLE public.employees 
ADD COLUMN IF NOT EXISTS is_married boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS spouse_is_working boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS number_of_children integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_disabled boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS spouse_is_disabled boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS epf_current_month numeric(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS epf_accumulated_ytd numeric(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS zakat_current_month numeric(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS zakat_accumulated_ytd numeric(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS mtd_accumulated_ytd numeric(10,2) DEFAULT 0;

-- Update the updated_at timestamp
UPDATE public.employees SET updated_at = now() WHERE id IN (SELECT id FROM public.employees LIMIT 1);
