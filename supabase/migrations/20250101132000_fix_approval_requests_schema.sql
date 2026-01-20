-- Fix attendance_approval_requests table to match application expectations

-- Add missing columns if they don't exist
DO $$ 
BEGIN
    -- Add company_id if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'attendance_approval_requests' 
                   AND column_name = 'company_id') THEN
        ALTER TABLE public.attendance_approval_requests 
        ADD COLUMN company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE;
    END IF;

    -- Rename requester_id to requester_user_id if needed
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'attendance_approval_requests' 
               AND column_name = 'requester_id') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name = 'attendance_approval_requests' 
                       AND column_name = 'requester_user_id') THEN
            ALTER TABLE public.attendance_approval_requests 
            RENAME COLUMN requester_id TO requester_user_id;
        END IF;
    END IF;

    -- Add requester_user_id if it doesn't exist at all
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'attendance_approval_requests' 
                   AND column_name = 'requester_user_id') THEN
        ALTER TABLE public.attendance_approval_requests 
        ADD COLUMN requester_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;

    -- Add request_type if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'attendance_approval_requests' 
                   AND column_name = 'request_type') THEN
        ALTER TABLE public.attendance_approval_requests 
        ADD COLUMN request_type VARCHAR(50) NOT NULL DEFAULT 'time_amendment';
    END IF;

    -- Add request_data if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'attendance_approval_requests' 
                   AND column_name = 'request_data') THEN
        ALTER TABLE public.attendance_approval_requests 
        ADD COLUMN request_data JSONB;
    END IF;

    -- Add current_step if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'attendance_approval_requests' 
                   AND column_name = 'current_step') THEN
        ALTER TABLE public.attendance_approval_requests 
        ADD COLUMN current_step INTEGER DEFAULT 1;
    END IF;

    -- Add completed_at if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'attendance_approval_requests' 
                   AND column_name = 'completed_at') THEN
        ALTER TABLE public.attendance_approval_requests 
        ADD COLUMN completed_at TIMESTAMP WITH TIME ZONE;
    END IF;

    -- Rename approver_id to approver_user_id in approval_actions if needed
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'approval_actions' 
               AND column_name = 'approver_id') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name = 'approval_actions' 
                       AND column_name = 'approver_user_id') THEN
            ALTER TABLE public.approval_actions 
            RENAME COLUMN approver_id TO approver_user_id;
        END IF;
    END IF;

    -- Add step_order if it doesn't exist in approval_actions
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'approval_actions' 
                   AND column_name = 'step_order') THEN
        ALTER TABLE public.approval_actions 
        ADD COLUMN step_order INTEGER DEFAULT 1;
    END IF;

    -- Rename action_at to actioned_at if needed
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'approval_actions' 
               AND column_name = 'action_at') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name = 'approval_actions' 
                       AND column_name = 'actioned_at') THEN
            ALTER TABLE public.approval_actions 
            RENAME COLUMN action_at TO actioned_at;
        END IF;
    END IF;
END $$;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_approval_requests_company 
  ON public.attendance_approval_requests(company_id);

CREATE INDEX IF NOT EXISTS idx_approval_requests_status 
  ON public.attendance_approval_requests(status);

CREATE INDEX IF NOT EXISTS idx_approval_requests_requester 
  ON public.attendance_approval_requests(requester_user_id);






