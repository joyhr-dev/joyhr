-- Remove 'night' from shift_type constraint
-- Update existing night shifts to 'regular' if any exist
UPDATE public.work_shifts
SET shift_type = 'regular'
WHERE shift_type = 'night';

-- Drop the old constraint
ALTER TABLE public.work_shifts
DROP CONSTRAINT IF EXISTS work_shifts_shift_type_check;

-- Add new constraint without 'night'
ALTER TABLE public.work_shifts
ADD CONSTRAINT work_shifts_shift_type_check
CHECK (shift_type IN ('regular', 'rotating', 'flexible'));



