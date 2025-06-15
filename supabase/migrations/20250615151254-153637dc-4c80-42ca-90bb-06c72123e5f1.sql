
-- Create a function to automatically clock out employees after a specified duration
CREATE OR REPLACE FUNCTION auto_clock_out_employees_by_duration()
RETURNS void AS $$
DECLARE
    record RECORD;
    auto_clock_out_hours_text TEXT;
    auto_clock_out_hours_interval INTERVAL;
BEGIN
    FOR record IN
        SELECT
            ar.id as attendance_id,
            ar.clock_in_time,
            cs.settings
        FROM
            public.attendance_records ar
        JOIN
            public.companies cs ON ar.company_id = cs.id
        WHERE
            ar.clock_out_time IS NULL
            AND ar.clock_in_time IS NOT NULL
            -- check if auto clock out is enabled for the company
            AND (cs.settings->'attendance_settings'->>'autoClockOutEnabled')::boolean = true
    LOOP
        -- Get the configured auto clock out hours
        auto_clock_out_hours_text := record.settings->'attendance_settings'->>'autoClockOutHours';
        
        -- Proceed only if the setting is a valid number
        IF auto_clock_out_hours_text ~ '^[0-9\.]+$' THEN
            auto_clock_out_hours_interval := (auto_clock_out_hours_text || ' hours')::interval;

            -- If the clock-in time + duration is in the past, clock them out
            IF record.clock_in_time + auto_clock_out_hours_interval < now() THEN
                UPDATE public.attendance_records
                SET
                    clock_out_time = record.clock_in_time + auto_clock_out_hours_interval,
                    notes = COALESCE(notes, '') || ' (Auto-clocked out)'
                WHERE
                    id = record.attendance_id;
            END IF;
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql
SECURITY DEFINER;

-- Schedule the function to run every 5 minutes. 
-- If a job with the same name already exists, this command will update it.
SELECT cron.schedule(
  'auto-clock-out-job', 
  '*/5 * * * *', 
  'SELECT auto_clock_out_employees_by_duration()'
);
