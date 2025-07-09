
-- Remove the existing EPF table that contains hardcoded rates
DROP TABLE IF EXISTS public."Section A_epf_malaysian_below60";

-- We'll keep the payroll calculation utilities but remove hardcoded rate constants
-- The rates will be moved to configurable database tables later
