-- Direct SQL fix to add employment_status column if missing
-- Run this in Supabase SQL Editor if the migration doesn't apply

-- Step 1: Add employment_status column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'employees' 
        AND column_name = 'employment_status'
    ) THEN
        ALTER TABLE public.employees 
        ADD COLUMN employment_status TEXT DEFAULT 'active';
        RAISE NOTICE '✓ Added employment_status column';
    ELSE
        RAISE NOTICE '✓ employment_status column already exists';
    END IF;
END $$;

-- Step 2: Add end_date column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'employees' 
        AND column_name = 'end_date'
    ) THEN
        ALTER TABLE public.employees 
        ADD COLUMN end_date DATE;
        RAISE NOTICE '✓ Added end_date column';
    ELSE
        RAISE NOTICE '✓ end_date column already exists';
    END IF;
END $$;

-- Step 3: Drop and recreate constraint with no_user_account option
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'employees_employment_status_check'
    ) THEN
        ALTER TABLE public.employees DROP CONSTRAINT employees_employment_status_check;
        RAISE NOTICE '✓ Dropped old constraint';
    END IF;
END $$;

ALTER TABLE public.employees 
ADD CONSTRAINT employees_employment_status_check 
CHECK (employment_status IN ('active', 'probation', 'permanent', 'retrenched', 'resigned', 'terminated', 'no_user_account'));

-- Step 4: Create indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_employees_employment_status ON public.employees(employment_status);
CREATE INDEX IF NOT EXISTS idx_employees_end_date ON public.employees(end_date);

-- Step 5: Add comment
COMMENT ON COLUMN public.employees.employment_status IS 'Current employment status: active, probation, permanent, retrenched, resigned, terminated, no_user_account';

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✅ All changes applied successfully!';
    RAISE NOTICE 'Please refresh your Supabase schema cache or restart the app.';
END $$;

