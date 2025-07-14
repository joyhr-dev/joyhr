-- Add salary tracking fields to employees table for MTD calculations
ALTER TABLE public.employees 
ADD COLUMN ytd_salary DECIMAL(15,2) DEFAULT 0,
ADD COLUMN ytd_mtd DECIMAL(15,2) DEFAULT 0,
ADD COLUMN months_worked INTEGER DEFAULT 0;