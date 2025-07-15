
-- Add new enum type for special employee categories
CREATE TYPE public.employee_category AS ENUM (
    'RESIDENT',
    'NON_RESIDENT', 
    'REP',
    'KNOWLEDGE_WORKER',
    'C_SUITE'
);

-- Add new column to employees table to store the employee category
ALTER TABLE public.employees 
ADD COLUMN employee_category public.employee_category DEFAULT 'RESIDENT';

-- Update existing records to set appropriate categories based on current data
UPDATE public.employees 
SET employee_category = CASE 
    WHEN special_category = 'REP' THEN 'REP'::employee_category
    WHEN special_category = 'KNOWLEDGE_WORKER' THEN 'KNOWLEDGE_WORKER'::employee_category
    WHEN resident_status = 'non_resident' THEN 'NON_RESIDENT'::employee_category
    ELSE 'RESIDENT'::employee_category
END;
