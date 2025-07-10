
-- Insert percentage rates for salaries RM20,000 and above for all EPF categories

-- Category A (EPF_A): Malaysian below 60 - Employee 11%, Employer 12%
INSERT INTO public.EPF_A (salary_min, salary_max, employee_contribution, employer_contribution, total_contribution, contribution_type) 
VALUES (20000, NULL, 11, 12, 23, 'percentage');

-- Category B (EPF_B): Non-Malaysian below 60 - Employee 11%, Employer RM5 (fixed)
INSERT INTO public.EPF_B (salary_min, salary_max, employee_contribution, employer_contribution, total_contribution, contribution_type) 
VALUES (20000, NULL, 11, 5, 0, 'mixed'); -- total_contribution 0 because it's calculated differently for mixed type

-- Category C (EPF_C): Non-Malaysian PR above 60 - Employee 5.5%, Employer 6%
INSERT INTO public.EPF_C (salary_min, salary_max, employee_contribution, employer_contribution, total_contribution, contribution_type) 
VALUES (20000, NULL, 5.5, 6, 11.5, 'percentage');

-- Category D (EPF_D): Non-Malaysian above 60 - Employee 5.5%, Employer RM5 (fixed)
INSERT INTO public.EPF_D (salary_min, salary_max, employee_contribution, employer_contribution, total_contribution, contribution_type) 
VALUES (20000, NULL, 5.5, 5, 0, 'mixed'); -- total_contribution 0 because it's calculated differently for mixed type

-- Category E (EPF_E): Malaysian above 60 - Employee 0%, Employer 4%
INSERT INTO public.EPF_E (salary_min, salary_max, employee_contribution, employer_contribution, total_contribution, contribution_type) 
VALUES (20000, NULL, 0, 4, 4, 'percentage');
