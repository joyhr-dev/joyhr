-- =====================================================
-- UNIFIED SCHEMA MIGRATION
-- Ensures proper table structure before other migrations
-- This runs BEFORE the conflicting migrations
-- =====================================================

-- Drop and recreate companies table with full schema
DROP TABLE IF EXISTS public.companies CASCADE;

CREATE TABLE public.companies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  postcode TEXT,
  country TEXT DEFAULT 'Malaysia',
  phone TEXT,
  email TEXT,
  website TEXT,
  registration_number TEXT,
  tax_number TEXT,
  logo_url TEXT,
  settings JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

-- Drop and recreate employees table with full schema
DROP TABLE IF EXISTS public.employees CASCADE;

CREATE TABLE public.employees (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id TEXT UNIQUE,
  full_name TEXT NOT NULL,
  ic_number TEXT,
  passport_number TEXT,
  date_of_birth DATE,
  gender TEXT,
  nationality TEXT DEFAULT 'Malaysian',
  marital_status TEXT,
  race TEXT,
  religion TEXT,
  job_title TEXT NOT NULL,
  department TEXT NOT NULL,
  start_date DATE NOT NULL,
  employment_type TEXT DEFAULT 'Permanent',
  probation_period INTEGER DEFAULT 3,
  reporting_manager TEXT,
  work_location TEXT,
  epf_number TEXT,
  socso_number TEXT,
  eis_number TEXT,
  tax_number TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  postcode TEXT,
  phone TEXT,
  email TEXT,
  emergency_contact_name TEXT,
  emergency_contact_relation TEXT,
  emergency_contact_phone TEXT,
  bank_name TEXT,
  account_number TEXT,
  basic_salary DECIMAL(10,2),
  allowances DECIMAL(10,2),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;

-- Create essential companies
INSERT INTO public.companies (id, name, code, description) VALUES
  ('550e8400-e29b-41d4-a716-446655440000', 'Sample Company', 'SAMPLE001', 'Sample company for testing'),
  ('00000000-0000-0000-0000-000000000002', 'System Administration', 'SYSTEM', 'System administration company')
ON CONFLICT (code) DO NOTHING;

COMMENT ON TABLE public.companies IS 'Central companies table with full schema (v2)';
COMMENT ON TABLE public.employees IS 'Central employees table with full schema (v2)';

