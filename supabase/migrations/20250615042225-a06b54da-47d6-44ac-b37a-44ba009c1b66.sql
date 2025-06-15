
-- First, let's create some sample companies if they don't exist
INSERT INTO public.companies (name, code, description, country, is_active, created_by)
SELECT 
    'TechCorp Solutions', 
    'TECH001', 
    'A leading technology solutions company',
    'Malaysia',
    true,
    '3bf16052-fa55-4382-87ad-abf5723ecdcc'
WHERE NOT EXISTS (
    SELECT 1 FROM public.companies WHERE code = 'TECH001'
);

INSERT INTO public.companies (name, code, description, country, is_active, created_by)
SELECT 
    'Global Manufacturing Ltd', 
    'GLOB002', 
    'International manufacturing and distribution company',
    'Malaysia',
    true,
    '3bf16052-fa55-4382-87ad-abf5723ecdcc'
WHERE NOT EXISTS (
    SELECT 1 FROM public.companies WHERE code = 'GLOB002'
);

INSERT INTO public.companies (name, code, description, country, is_active, created_by)
SELECT 
    'Innovation Dynamics', 
    'INNO003', 
    'Cutting-edge research and development firm',
    'Malaysia',
    true,
    '3bf16052-fa55-4382-87ad-abf5723ecdcc'
WHERE NOT EXISTS (
    SELECT 1 FROM public.companies WHERE code = 'INNO003'
);

-- Now grant access to all companies for the user
DO $$
DECLARE
    target_user_id UUID := '3bf16052-fa55-4382-87ad-abf5723ecdcc';
    company_record RECORD;
BEGIN
    -- Grant access to all active companies
    FOR company_record IN 
        SELECT id FROM public.companies WHERE is_active = true
    LOOP
        -- Insert company access if it doesn't already exist
        INSERT INTO public.company_users (company_id, user_id, role, created_by)
        VALUES (company_record.id, target_user_id, 'company_admin', target_user_id)
        ON CONFLICT (company_id, user_id) DO UPDATE SET
            is_active = true,
            role = 'company_admin';
    END LOOP;
    
    RAISE NOTICE 'Successfully granted access to all companies for user';
END $$;
