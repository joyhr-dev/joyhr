-- Add employee category and MTD-related fields to employees table
-- These fields are used for payroll and tax calculations

-- Create employee category enum type
DO $$ BEGIN
    CREATE TYPE public.employee_category AS ENUM ('RESIDENT', 'NON_RESIDENT', 'REP', 'KNOWLEDGE_WORKER', 'C_SUITE');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Add employee_category column if it doesn't exist
DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN employee_category public.employee_category DEFAULT 'RESIDENT';
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

-- Add other MTD-related columns if they don't exist
DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN tax_category TEXT DEFAULT 'KA1';
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN children_count INTEGER DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN is_disabled BOOLEAN DEFAULT false;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN spouse_is_disabled BOOLEAN DEFAULT false;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN resident_status TEXT DEFAULT 'resident';
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN special_category TEXT;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN epf_rate DECIMAL(5,2) DEFAULT 11.00;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN is_married BOOLEAN DEFAULT false;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN spouse_is_working BOOLEAN DEFAULT false;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN number_of_children INTEGER DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN remaining_months INTEGER DEFAULT 12;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN mtd_accumulated DECIMAL(12,2) DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN epf_current_month DECIMAL(12,2) DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN epf_accumulated_ytd DECIMAL(12,2) DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN zakat_current_month DECIMAL(12,2) DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN zakat_accumulated_ytd DECIMAL(12,2) DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN mtd_accumulated_ytd DECIMAL(12,2) DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN zakat_amount DECIMAL(12,2) DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN epf_monthly_contribution DECIMAL(12,2) DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN ytd_salary DECIMAL(12,2) DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN ytd_mtd DECIMAL(12,2) DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.employees
    ADD COLUMN months_worked INTEGER DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

-- Create index on employee_category for faster queries
CREATE INDEX IF NOT EXISTS idx_employees_category ON public.employees(employee_category);

COMMENT ON COLUMN public.employees.employee_category IS 
  'Employee category for MTD tax calculation: RESIDENT, NON_RESIDENT, REP, KNOWLEDGE_WORKER, C_SUITE';






