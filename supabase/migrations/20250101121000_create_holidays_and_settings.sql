-- =====================================================
-- PUBLIC HOLIDAYS AND WORKING DAYS SETTINGS
-- =====================================================

-- Create public_holidays table
CREATE TABLE IF NOT EXISTS public.public_holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  date DATE NOT NULL,
  holiday_type TEXT DEFAULT 'public' CHECK (holiday_type IN ('public', 'company', 'observance')),
  is_mandatory BOOLEAN DEFAULT true,
  description TEXT,
  is_recurring BOOLEAN DEFAULT false, -- If true, repeats every year
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(company_id, date, name)
);

-- Create company_working_days table
CREATE TABLE IF NOT EXISTS public.company_working_days (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL UNIQUE,
  monday BOOLEAN DEFAULT true,
  tuesday BOOLEAN DEFAULT true,
  wednesday BOOLEAN DEFAULT true,
  thursday BOOLEAN DEFAULT true,
  friday BOOLEAN DEFAULT true,
  saturday BOOLEAN DEFAULT false,
  sunday BOOLEAN DEFAULT false,
  work_hours_start TIME DEFAULT '09:00:00',
  work_hours_end TIME DEFAULT '17:00:00',
  break_hours_start TIME DEFAULT '12:00:00',
  break_hours_end TIME DEFAULT '13:00:00',
  total_work_hours_per_day DECIMAL(4,2) DEFAULT 8.0,
  timezone TEXT DEFAULT 'Asia/Kuala_Lumpur',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.public_holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_working_days ENABLE ROW LEVEL SECURITY;

-- Add dev mode policies for public_holidays
CREATE POLICY "Dev mode: Allow all on public_holidays"
ON public.public_holidays
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- Add dev mode policies for company_working_days
CREATE POLICY "Dev mode: Allow all on company_working_days"
ON public.company_working_days
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- Insert default Malaysian public holidays for 2025
INSERT INTO public.public_holidays (company_id, name, date, holiday_type, is_recurring, description)
SELECT 
  id as company_id,
  'New Year''s Day' as name,
  '2025-01-01' as date,
  'public' as holiday_type,
  true as is_recurring,
  'New Year celebration' as description
FROM public.companies
WHERE code IN ('SAMPLE001', 'JOYHR')
ON CONFLICT (company_id, date, name) DO NOTHING;

INSERT INTO public.public_holidays (company_id, name, date, holiday_type, is_recurring, description)
SELECT 
  id,
  unnest(ARRAY[
    'Chinese New Year',
    'Chinese New Year (2nd day)',
    'Labour Day',
    'Wesak Day',
    'Agong''s Birthday',
    'Hari Raya Aidiladha',
    'Awal Muharram',
    'National Day',
    'Malaysia Day',
    'Maulidur Rasul',
    'Deepavali',
    'Christmas'
  ]),
  unnest(ARRAY[
    '2025-01-29'::date,
    '2025-01-30'::date,
    '2025-05-01'::date,
    '2025-05-12'::date,
    '2025-06-07'::date,
    '2025-06-16'::date,
    '2025-07-07'::date,
    '2025-08-31'::date,
    '2025-09-16'::date,
    '2025-09-05'::date,
    '2025-10-20'::date,
    '2025-12-25'::date
  ]),
  'public',
  false,
  'Malaysian public holiday'
FROM public.companies
WHERE code IN ('SAMPLE001', 'JOYHR')
ON CONFLICT (company_id, date, name) DO NOTHING;

-- Create default working days for companies
INSERT INTO public.company_working_days (
  company_id,
  monday, tuesday, wednesday, thursday, friday, saturday, sunday,
  work_hours_start, work_hours_end,
  break_hours_start, break_hours_end,
  total_work_hours_per_day
)
SELECT 
  id,
  true, true, true, true, true, false, false,
  '09:00:00', '17:00:00',
  '12:00:00', '13:00:00',
  8.0
FROM public.companies
WHERE code IN ('SAMPLE001', 'JOYHR')
ON CONFLICT (company_id) DO NOTHING;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_public_holidays_company_date ON public.public_holidays(company_id, date);
CREATE INDEX IF NOT EXISTS idx_public_holidays_date ON public.public_holidays(date);

COMMENT ON TABLE public.public_holidays IS 'Company-specific public and observance holidays';
COMMENT ON TABLE public.company_working_days IS 'Company working days configuration and business hours';






