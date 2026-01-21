-- Add employment_status and end_date columns to employees table
-- First add the column if it doesn't exist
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
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'employees' 
        AND column_name = 'end_date'
    ) THEN
        ALTER TABLE public.employees 
        ADD COLUMN end_date DATE;
    END IF;
END $$;

-- Drop existing constraint if it exists
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'employees_employment_status_check'
    ) THEN
        ALTER TABLE public.employees DROP CONSTRAINT employees_employment_status_check;
    END IF;
END $$;

-- Add constraint for employment_status
ALTER TABLE public.employees 
ADD CONSTRAINT employees_employment_status_check 
CHECK (employment_status IN ('active', 'probation', 'permanent', 'retrenched', 'resigned', 'terminated'));

-- Create index for employment_status for better query performance
CREATE INDEX IF NOT EXISTS idx_employees_employment_status ON public.employees(employment_status);
CREATE INDEX IF NOT EXISTS idx_employees_end_date ON public.employees(end_date);

-- Add comment for documentation
COMMENT ON COLUMN public.employees.employment_status IS 'Current employment status: active, probation, permanent, retrenched, resigned, terminated';
COMMENT ON COLUMN public.employees.end_date IS 'End date of employment (null for active employees)';

