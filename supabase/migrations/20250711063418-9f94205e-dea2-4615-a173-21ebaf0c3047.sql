
-- First, let's create the new EPF tables with the correct categorization
-- We'll keep the existing data structure but ensure proper categorization

-- Update the existing tables to match the new category definitions
-- Category A: Malaysian OR Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and below 60
-- Category B: Non-Malaysians (registered from 1 Aug 1998) and below 60  
-- Category C: Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and 60+ years
-- Category D: Non-Malaysians (registered from 1 Aug 1998) and 60+ years
-- Category E: Malaysians only and 60+ years

-- The existing tables EPF_A, EPF_B, EPF_C, EPF_D, EPF_E already match our new categorization
-- We just need to update the employee categorization logic in the code

-- Add a new column to employees table to track EPF registration date for non-Malaysians
ALTER TABLE public.employees 
ADD COLUMN IF NOT EXISTS epf_registration_date DATE;

-- Add comment to clarify the EPF categories
COMMENT ON TABLE public.epf_a IS 'Category A: Malaysian OR Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and below 60 years old';
COMMENT ON TABLE public.epf_b IS 'Category B: Non-Malaysians (registered from 1 Aug 1998) and below 60 years old';
COMMENT ON TABLE public.epf_c IS 'Category C: Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and age 60 years old and above';
COMMENT ON TABLE public.epf_d IS 'Category D: Non-Malaysians (registered from 1 Aug 1998) and 60 years old and above';
COMMENT ON TABLE public.epf_e IS 'Category E: Malaysians only and age 60 years old and above';
