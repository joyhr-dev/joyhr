
-- Add missing columns to payroll_runs table
ALTER TABLE payroll_runs 
ADD COLUMN IF NOT EXISTS pay_date DATE,
ADD COLUMN IF NOT EXISTS total_employees INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_gross_pay DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_net_pay DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_deductions DECIMAL(10,2) DEFAULT 0;

-- Add missing columns to payroll_entries table
ALTER TABLE payroll_entries 
ADD COLUMN IF NOT EXISTS employee_name TEXT,
ADD COLUMN IF NOT EXISTS department TEXT,
ADD COLUMN IF NOT EXISTS overtime_hours DECIMAL(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS overtime_rate DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS overtime_amount DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS tax_category TEXT,
ADD COLUMN IF NOT EXISTS employee_category TEXT,
ADD COLUMN IF NOT EXISTS python_calculation_details JSONB;
