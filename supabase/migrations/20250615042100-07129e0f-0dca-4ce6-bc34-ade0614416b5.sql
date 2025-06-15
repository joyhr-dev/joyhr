
-- Grant access to all companies for user desmondkeo@gmail.com
-- First, let's find the user ID for the email
DO $$
DECLARE
    target_user_id UUID;
    company_record RECORD;
BEGIN
    -- Get the user ID for the email
    SELECT id INTO target_user_id 
    FROM auth.users 
    WHERE email = 'desmondkeo@gmail.com';
    
    -- Check if user exists
    IF target_user_id IS NULL THEN
        RAISE EXCEPTION 'User with email desmondkeo@gmail.com not found';
    END IF;
    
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
    
    RAISE NOTICE 'Successfully granted access to all companies for user desmondkeo@gmail.com';
END $$;
