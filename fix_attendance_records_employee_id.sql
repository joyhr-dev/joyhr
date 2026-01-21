-- Fix attendance_records table to add employee_id column
-- Run this in Supabase SQL Editor

-- Step 1: Add employee_id column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'attendance_records' 
        AND column_name = 'employee_id'
    ) THEN
        ALTER TABLE public.attendance_records 
        ADD COLUMN employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE;
        
        RAISE NOTICE '✓ Added employee_id column to attendance_records';
    ELSE
        RAISE NOTICE '✓ employee_id column already exists';
    END IF;
END $$;

-- Step 2: Make user_id nullable (employees without accounts won't have user_id)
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
        
        RAISE NOTICE '✓ Made user_id nullable';
    ELSE
        RAISE NOTICE '✓ user_id is already nullable';
    END IF;
END $$;

-- Step 3: Drop existing constraint if it exists to avoid conflicts
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'attendance_records_user_or_employee_check'
    ) THEN
        ALTER TABLE public.attendance_records DROP CONSTRAINT attendance_records_user_or_employee_check;
        RAISE NOTICE '✓ Dropped old constraint';
    END IF;
END $$;

-- Step 4: Add constraint: either user_id or employee_id must be provided
ALTER TABLE public.attendance_records
ADD CONSTRAINT attendance_records_user_or_employee_check 
CHECK (user_id IS NOT NULL OR employee_id IS NOT NULL);

RAISE NOTICE '✓ Added constraint: either user_id or employee_id required';

-- Step 5: Create index for employee_id queries
CREATE INDEX IF NOT EXISTS idx_attendance_employee_company 
  ON public.attendance_records(employee_id, company_id) 
  WHERE employee_id IS NOT NULL;

RAISE NOTICE '✓ Created index for employee_id';

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✅ All changes applied successfully!';
    RAISE NOTICE 'The employee_id column has been added to attendance_records.';
    RAISE NOTICE 'You can now clock in employees without user accounts.';
END $$;

