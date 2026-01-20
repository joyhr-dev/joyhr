-- Fix payroll_runs table schema for dev mode compatibility
-- Drop the foreign key constraint on created_by to allow dev mode users

-- Drop the constraint if it exists
ALTER TABLE public.payroll_runs 
DROP CONSTRAINT IF EXISTS payroll_runs_created_by_fkey;

-- Make created_by nullable to handle dev mode
ALTER TABLE public.payroll_runs 
ALTER COLUMN created_by DROP NOT NULL;

-- Add a comment explaining this is for dev mode
COMMENT ON COLUMN public.payroll_runs.created_by IS 
  'User who created the payroll run. Can be NULL in dev mode for mock users.';






