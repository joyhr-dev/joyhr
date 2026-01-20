-- =====================================================
-- SHIFTS MANAGEMENT SYSTEM
-- Support for multiple shifts and employee group assignments
-- Malaysian Employment Act: Max 45 hours per week
-- =====================================================

-- First ensure employee_groups table exists
CREATE TABLE IF NOT EXISTS public.employee_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(company_id, name)
);

-- Enable RLS on employee_groups
ALTER TABLE public.employee_groups ENABLE ROW LEVEL SECURITY;

-- Create work_shifts table
CREATE TABLE IF NOT EXISTS public.work_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  shift_type TEXT DEFAULT 'regular' CHECK (shift_type IN ('regular', 'rotating', 'flexible', 'night')),
  
  -- Timing
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  break_duration INTEGER DEFAULT 60, -- minutes
  
  -- Days (which days this shift applies to)
  monday BOOLEAN DEFAULT true,
  tuesday BOOLEAN DEFAULT true,
  wednesday BOOLEAN DEFAULT true,
  thursday BOOLEAN DEFAULT true,
  friday BOOLEAN DEFAULT true,
  saturday BOOLEAN DEFAULT false,
  sunday BOOLEAN DEFAULT false,
  
  -- Calculated fields
  hours_per_day DECIMAL(4,2),
  hours_per_week DECIMAL(5,2),
  
  -- Validation
  is_active BOOLEAN DEFAULT true,
  color TEXT DEFAULT '#3B82F6', -- For visual identification
  
  -- Compliance
  max_weekly_hours DECIMAL(5,2) DEFAULT 45.0, -- Malaysian law: max 45 hours
  overtime_threshold DECIMAL(4,2) DEFAULT 8.0, -- Hours per day before OT
  
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(company_id, name)
);

-- Create employee_group_shifts junction table
CREATE TABLE IF NOT EXISTS public.employee_group_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_group_id UUID REFERENCES public.employee_groups(id) ON DELETE CASCADE NOT NULL,
  shift_id UUID REFERENCES public.work_shifts(id) ON DELETE CASCADE NOT NULL,
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_to DATE,
  is_primary BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(employee_group_id, shift_id, effective_from)
);

-- Enable RLS
ALTER TABLE public.work_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_group_shifts ENABLE ROW LEVEL SECURITY;

-- Dev mode RLS policies
CREATE POLICY "Dev mode: Allow all on work_shifts"
ON public.work_shifts
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Dev mode: Allow all on employee_group_shifts"
ON public.employee_group_shifts
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- Function to calculate hours for a shift
CREATE OR REPLACE FUNCTION calculate_shift_hours()
RETURNS TRIGGER AS $$
DECLARE
  work_minutes INTEGER;
  working_days INTEGER;
BEGIN
  -- Calculate work minutes (time difference minus break)
  work_minutes := EXTRACT(EPOCH FROM (NEW.end_time - NEW.start_time)) / 60 - NEW.break_duration;
  
  -- Hours per day
  NEW.hours_per_day := ROUND((work_minutes::DECIMAL / 60), 2);
  
  -- Count working days
  working_days := 0;
  IF NEW.monday THEN working_days := working_days + 1; END IF;
  IF NEW.tuesday THEN working_days := working_days + 1; END IF;
  IF NEW.wednesday THEN working_days := working_days + 1; END IF;
  IF NEW.thursday THEN working_days := working_days + 1; END IF;
  IF NEW.friday THEN working_days := working_days + 1; END IF;
  IF NEW.saturday THEN working_days := working_days + 1; END IF;
  IF NEW.sunday THEN working_days := working_days + 1; END IF;
  
  -- Hours per week
  NEW.hours_per_week := ROUND((NEW.hours_per_day * working_days), 2);
  
  -- Validate Malaysian employment law: max 45 hours per week
  IF NEW.hours_per_week > 45.0 THEN
    RAISE EXCEPTION 'Shift exceeds Malaysian Employment Act limit of 45 hours per week (calculated: % hours)', NEW.hours_per_week;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-calculate hours
CREATE TRIGGER calculate_shift_hours_trigger
BEFORE INSERT OR UPDATE ON public.work_shifts
FOR EACH ROW
EXECUTE FUNCTION calculate_shift_hours();

-- Create default shift for existing companies
INSERT INTO public.work_shifts (
  company_id,
  name,
  description,
  shift_type,
  start_time,
  end_time,
  break_duration,
  monday, tuesday, wednesday, thursday, friday, saturday, sunday,
  color
)
SELECT 
  id,
  'Regular Shift',
  'Standard 9-to-5 working hours',
  'regular',
  '09:00:00',
  '17:00:00',
  60,
  true, true, true, true, true, false, false,
  '#3B82F6'
FROM public.companies
WHERE code IN ('SAMPLE001', 'JOYHR')
ON CONFLICT (company_id, name) DO NOTHING;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_work_shifts_company ON public.work_shifts(company_id);
CREATE INDEX IF NOT EXISTS idx_employee_group_shifts_group ON public.employee_group_shifts(employee_group_id);
CREATE INDEX IF NOT EXISTS idx_employee_group_shifts_shift ON public.employee_group_shifts(shift_id);

COMMENT ON TABLE public.work_shifts IS 'Work shifts configuration with Malaysian Employment Act compliance (max 45 hours/week)';
COMMENT ON TABLE public.employee_group_shifts IS 'Assignment of shifts to employee groups';
COMMENT ON COLUMN public.work_shifts.max_weekly_hours IS 'Malaysian Employment Act 1955: Maximum 45 hours per week for non-shift workers';

