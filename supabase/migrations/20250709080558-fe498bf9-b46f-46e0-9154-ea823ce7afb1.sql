
-- Add EPF category selection columns to employees table
ALTER TABLE public.employees 
ADD COLUMN epf_category text DEFAULT NULL,
ADD COLUMN epf_age_group text DEFAULT NULL,
ADD COLUMN epf_category_override boolean DEFAULT false;

-- Add check constraints for valid values
ALTER TABLE public.employees 
ADD CONSTRAINT check_epf_category 
CHECK (epf_category IS NULL OR epf_category IN ('malaysian', 'non_malaysian', 'non_malaysian_pr'));

ALTER TABLE public.employees 
ADD CONSTRAINT check_epf_age_group 
CHECK (epf_age_group IS NULL OR epf_age_group IN ('below_60', 'above_60'));

-- Update existing records to have default values based on nationality and age
UPDATE public.employees 
SET 
  epf_category = CASE 
    WHEN nationality ILIKE '%malaysian%' OR nationality ILIKE '%malaysia%' THEN 'malaysian'
    WHEN nationality ILIKE '%permanent resident%' OR nationality ILIKE '%pr%' THEN 'non_malaysian_pr'
    ELSE 'non_malaysian'
  END,
  epf_age_group = CASE 
    WHEN date_of_birth IS NOT NULL AND 
         EXTRACT(YEAR FROM AGE(CURRENT_DATE, date_of_birth)) >= 60 THEN 'above_60'
    ELSE 'below_60'
  END,
  epf_category_override = false
WHERE epf_category IS NULL OR epf_age_group IS NULL;
