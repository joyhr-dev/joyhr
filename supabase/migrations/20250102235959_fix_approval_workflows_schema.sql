-- Fix approval_workflows table schema to ensure all required columns exist
-- This migration handles cases where the table was created by different migrations

-- Add workflow_name column if it doesn't exist (some migrations use 'name')
DO $$ 
BEGIN
  -- Check if 'name' column exists but 'workflow_name' doesn't
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'approval_workflows' 
    AND column_name = 'name'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'approval_workflows' 
    AND column_name = 'workflow_name'
  ) THEN
    -- Rename 'name' to 'workflow_name'
    ALTER TABLE public.approval_workflows RENAME COLUMN name TO workflow_name;
  END IF;
  
  -- Add workflow_name if neither exists (shouldn't happen, but safety check)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'approval_workflows' 
    AND column_name = 'workflow_name'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'approval_workflows' 
    AND column_name = 'name'
  ) THEN
    ALTER TABLE public.approval_workflows ADD COLUMN workflow_name TEXT;
  END IF;
END $$;

-- Add request_type column if it doesn't exist
ALTER TABLE public.approval_workflows 
ADD COLUMN IF NOT EXISTS request_type TEXT;

-- Add created_by column if it doesn't exist (make it nullable)
ALTER TABLE public.approval_workflows 
ADD COLUMN IF NOT EXISTS created_by UUID;

-- Make created_by nullable (in case it was created as NOT NULL)
DO $$ 
BEGIN
  -- Only alter if column exists and is NOT NULL
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'approval_workflows' 
    AND column_name = 'created_by'
    AND is_nullable = 'NO'
  ) THEN
    ALTER TABLE public.approval_workflows 
    ALTER COLUMN created_by DROP NOT NULL;
  END IF;
END $$;

