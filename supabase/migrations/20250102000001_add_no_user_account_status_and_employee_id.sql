-- Add 'no_user_account' to employment_status allowed values
-- First, drop the constraint if it exists
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'employees_employment_status_check'
    ) THEN
        ALTER TABLE public.employees DROP CONSTRAINT employees_employment_status_check;
    END IF;
END $$;

-- Add the new constraint with 'no_user_account' included
ALTER TABLE public.employees 
ADD CONSTRAINT employees_employment_status_check 
CHECK (employment_status IN ('active', 'probation', 'permanent', 'retrenched', 'resigned', 'terminated', 'no_user_account'));

-- Add employee_id column to attendance_records to support clock-in without user accounts
ALTER TABLE public.attendance_records 
ADD COLUMN IF NOT EXISTS employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE;

-- Make user_id nullable (employees without accounts won't have user_id)
-- Only if the column exists and is NOT NULL
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'attendance_records' 
        AND column_name = 'user_id'
        AND is_nullable = 'NO'
    ) THEN
        ALTER TABLE public.attendance_records 
        ALTER COLUMN user_id DROP NOT NULL;
    END IF;
END $$;

-- Drop existing constraint if it exists to avoid conflicts
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'attendance_records_user_or_employee_check'
    ) THEN
        ALTER TABLE public.attendance_records DROP CONSTRAINT attendance_records_user_or_employee_check;
    END IF;
END $$;

-- Add constraint: either user_id or employee_id must be provided
ALTER TABLE public.attendance_records
ADD CONSTRAINT attendance_records_user_or_employee_check 
CHECK (user_id IS NOT NULL OR employee_id IS NOT NULL);

-- Create index for employee_id queries
CREATE INDEX IF NOT EXISTS idx_attendance_employee_company 
  ON public.attendance_records(employee_id, company_id) 
  WHERE employee_id IS NOT NULL;

-- Update comment
COMMENT ON COLUMN public.employees.employment_status IS 'Current employment status: active, probation, permanent, retrenched, resigned, terminated, no_user_account';

