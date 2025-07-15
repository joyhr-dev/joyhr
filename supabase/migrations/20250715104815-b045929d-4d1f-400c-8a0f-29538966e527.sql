
-- Add missing tax-related fields to the employees table
ALTER TABLE public.employees 
ADD COLUMN IF NOT EXISTS is_married boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS spouse_is_working boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS remaining_months integer DEFAULT 11,
ADD COLUMN IF NOT EXISTS mtd_accumulated numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS zakat_current_month numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS zakat_accumulated numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS epf_accumulated_ytd numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS epf_monthly_contribution numeric DEFAULT 0;

-- Update existing records to have default values for new fields
UPDATE public.employees 
SET 
  is_married = false,
  spouse_is_working = false,
  remaining_months = 11,
  mtd_accumulated = COALESCE(ytd_mtd, 0),
  zakat_current_month = COALESCE(zakat_amount, 0),
  zakat_accumulated = 0,
  epf_accumulated_ytd = 0,
  epf_monthly_contribution = 0
WHERE is_married IS NULL OR spouse_is_working IS NULL OR remaining_months IS NULL;
