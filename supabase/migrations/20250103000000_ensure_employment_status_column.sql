-- Ensure employment_status column exists in employees table
-- This migration is safe to run multiple times

-- Check if column exists and add if not
DO $$ 
BEGIN
    -- Add employment_status column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'employees' 
        AND column_name = 'employment_status'
    ) THEN
        ALTER TABLE public.employees 
        ADD COLUMN employment_status TEXT DEFAULT 'active';
        
        RAISE NOTICE 'Added employment_status column to employees table';
    ELSE
        RAISE NOTICE 'employment_status column already exists in employees table';
    END IF;

    -- Add end_date column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'employees' 
        AND column_name = 'end_date'
    ) THEN
        ALTER TABLE public.employees 
        ADD COLUMN end_date DATE;
        
        RAISE NOTICE 'Added end_date column to employees table';
    END IF;
END $$;

-- Drop existing constraint if it exists (to update it)
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'employees_employment_status_check'
    ) THEN
        ALTER TABLE public.employees DROP CONSTRAINT employees_employment_status_check;
        RAISE NOTICE 'Dropped existing employment_status constraint';
    END IF;
END $$;

-- Add/Update constraint for employment_status (with no_user_account)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'employees_employment_status_check'
    ) THEN
        ALTER TABLE public.employees 
        ADD CONSTRAINT employees_employment_status_check 
        CHECK (employment_status IN ('active', 'probation', 'permanent', 'retrenched', 'resigned', 'terminated', 'no_user_account'));
        
        RAISE NOTICE 'Added employment_status constraint with no_user_account';
    END IF;
END $$;

-- Create indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_employees_employment_status ON public.employees(employment_status);
CREATE INDEX IF NOT EXISTS idx_employees_end_date ON public.employees(end_date);

-- Update comment
COMMENT ON COLUMN public.employees.employment_status IS 'Current employment status: active, probation, permanent, retrenched, resigned, terminated, no_user_account';

