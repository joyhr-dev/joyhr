
-- First, we remove the foreign key constraint that causes the error when deleting an employee.
-- This is also better for an audit log, as it will preserve history even if an employee is fully deleted.
ALTER TABLE public.employee_activity_log DROP CONSTRAINT IF EXISTS employee_activity_log_employee_id_fkey;

-- Second, we update the logging function to correctly identify the employee 
-- for activities on related tables (like training, skills, etc.), which fixes a related bug.
CREATE OR REPLACE FUNCTION public.log_employee_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  action_description TEXT;
  current_user_id UUID;
  log_employee_id UUID;
BEGIN
  -- Get current user ID
  current_user_id := auth.uid();
  
  -- Skip if no authenticated user (system operations)
  IF current_user_id IS NULL THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  -- Determine action description based on operation
  IF TG_OP = 'INSERT' THEN
    action_description := 'Record created in ' || TG_TABLE_NAME;
  ELSIF TG_OP = 'UPDATE' THEN
    action_description := 'Record updated in ' || TG_TABLE_NAME;
  ELSIF TG_OP = 'DELETE' THEN
    action_description := 'Record deleted from ' || TG_TABLE_NAME;
  END IF;

  -- Determine the employee_id based on the table the trigger is on
  IF TG_TABLE_NAME = 'employees' THEN
    log_employee_id := COALESCE(NEW.id, OLD.id);
  ELSE
    log_employee_id := COALESCE(NEW.employee_id, OLD.employee_id);
  END IF;

  -- Insert activity log
  INSERT INTO public.employee_activity_log (
    employee_id,
    action_type,
    table_name,
    description,
    performed_by
  ) VALUES (
    log_employee_id,
    LOWER(TG_OP),
    TG_TABLE_NAME,
    action_description,
    current_user_id
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;
