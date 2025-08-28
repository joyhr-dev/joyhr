-- Fix notification types constraint to include employee_registration_pending
-- This fixes the error when submitting employee registration forms

-- Drop the existing check constraint
ALTER TABLE public.notifications DROP CONSTRAINT IF EXISTS notifications_type_check;

-- Add the new check constraint with all required notification types
ALTER TABLE public.notifications ADD CONSTRAINT notifications_type_check 
  CHECK (type IN (
    'onboarding_pending', 
    'leave_request', 
    'timesheet_missing', 
    'document_required',
    'employee_registration_pending'
  ));

-- Verify the constraint was added
SELECT conname, pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conrelid = 'public.notifications'::regclass 
AND conname = 'notifications_type_check';
