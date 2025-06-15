
-- Drop the existing trigger if it exists to allow for function replacement
DROP TRIGGER IF EXISTS before_insert_attendance_record_enforce_single_clock_in ON public.attendance_records;

-- This function enforces the 'Multiple Clock-ins' setting.
-- It prevents a new clock-in if an employee already has an active one and the setting is disabled.
CREATE OR REPLACE FUNCTION public.enforce_single_clock_in()
RETURNS TRIGGER AS $$
DECLARE
    company_settings JSONB;
    multiple_clock_in_enabled BOOLEAN;
    existing_clock_in_count INTEGER;
BEGIN
    -- Fetch the company's settings
    SELECT settings INTO company_settings
    FROM public.companies
    WHERE id = NEW.company_id;

    -- Check the 'multipleClockInEnabled' setting. Default to 'true' if not set.
    multiple_clock_in_enabled := COALESCE((company_settings->'attendance_settings'->>'multipleClockInEnabled')::boolean, true);

    -- If multiple clock-ins are disabled, check for an active session
    IF NOT multiple_clock_in_enabled THEN
        SELECT COUNT(*) INTO existing_clock_in_count
        FROM public.attendance_records
        WHERE user_id = NEW.user_id
          AND company_id = NEW.company_id
          AND clock_out_time IS NULL;

        -- If an active session exists, prevent the new clock-in
        IF existing_clock_in_count > 0 THEN
            RAISE EXCEPTION 'Multiple clock-ins are disabled. Please clock out from your existing session before clocking in again.';
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create the trigger to run the function before a new attendance record is inserted
CREATE TRIGGER before_insert_attendance_record_enforce_single_clock_in
BEFORE INSERT ON public.attendance_records
FOR EACH ROW
EXECUTE FUNCTION public.enforce_single_clock_in();

-- This schedules the 'Automatic Clock Out' function to run every 15 minutes.
-- It will update the existing job with the name 'auto-clock-out-job' or create it if it doesn't exist.
SELECT cron.schedule(
  'auto-clock-out-job',
  '*/15 * * * *', -- every 15 minutes
  'SELECT public.auto_clock_out_employees_by_duration()'
);
