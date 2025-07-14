
-- Delete existing 2025 tax brackets to replace with correct ones
DELETE FROM public.mtd_tax_brackets_2025;

-- Insert correct 2025 annual tax brackets based on LHDN official rates
INSERT INTO public.mtd_tax_brackets_2025 (rate_type, chargeable_income_min, chargeable_income_max, tax_rate) VALUES
-- Category A: 0 - 5,000 (0%)
('annual', 0, 5000, 0),
-- Category B: 5,001 - 20,000 (1%)
('annual', 5001, 20000, 1),
-- Category C: 20,001 - 35,000 (3%)
('annual', 20001, 35000, 3),
-- Category D: 35,001 - 50,000 (6%)
('annual', 35001, 50000, 6),
-- Category E: 50,001 - 70,000 (11%)
('annual', 50001, 70000, 11),
-- Category F: 70,001 - 100,000 (19%)
('annual', 70001, 100000, 19),
-- Category G: 100,001 - 400,000 (25%)
('annual', 100001, 400000, 25),
-- Category H: 400,001 - 600,000 (26%)
('annual', 400001, 600000, 26),
-- Category I: 600,001 - 2,000,000 (28%)
('annual', 600001, 2000000, 28),
-- Category J: Exceeding 2,000,000 (30%)
('annual', 2000001, NULL, 30);

-- Insert corresponding monthly tax brackets (annual amounts divided by 12)
INSERT INTO public.mtd_tax_brackets_2025 (rate_type, chargeable_income_min, chargeable_income_max, tax_rate) VALUES
-- Category A: 0 - 416.67 (0%)
('monthly', 0, 416.67, 0),
-- Category B: 416.68 - 1,666.67 (1%)
('monthly', 416.68, 1666.67, 1),
-- Category C: 1,666.68 - 2,916.67 (3%)
('monthly', 1666.68, 2916.67, 3),
-- Category D: 2,916.68 - 4,166.67 (6%)
('monthly', 2916.68, 4166.67, 6),
-- Category E: 4,166.68 - 5,833.33 (11%)
('monthly', 4166.68, 5833.33, 11),
-- Category F: 5,833.34 - 8,333.33 (19%)
('monthly', 5833.34, 8333.33, 19),
-- Category G: 8,333.34 - 33,333.33 (25%)
('monthly', 8333.34, 33333.33, 25),
-- Category H: 33,333.34 - 50,000.00 (26%)
('monthly', 33333.34, 50000.00, 26),
-- Category I: 50,000.01 - 166,666.67 (28%)
('monthly', 50000.01, 166666.67, 28),
-- Category J: Exceeding 166,666.67 (30%)
('monthly', 166666.68, NULL, 30);
