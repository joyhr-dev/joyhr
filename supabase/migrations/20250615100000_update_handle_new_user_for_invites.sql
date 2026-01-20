
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  company_id_to_link UUID;
  company_code_to_link TEXT;
  employee_id_to_link UUID;
BEGIN
  -- Insert into profiles table
  INSERT INTO public.profiles (id, email, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'first_name',
    NEW.raw_user_meta_data->>'last_name'
  );
  
  -- Check if this is a system admin user
  IF NEW.raw_user_meta_data->>'role' = 'system_admin' THEN
    -- For system admin users, don't create a user_roles entry
    -- The system_admin_roles table will be handled separately
    NULL;
  ELSE
    -- Assign default employee role (link to sample company)
    INSERT INTO public.user_roles (user_id, company_id, role)
    VALUES (NEW.id, (SELECT id FROM public.companies WHERE code = 'SAMPLE001' LIMIT 1), 'employee');
  END IF;

  -- Link user to company if company_code is provided
  company_code_to_link := NEW.raw_user_meta_data->>'company_code';
  IF company_code_to_link IS NOT NULL THEN
    SELECT id INTO company_id_to_link FROM public.companies WHERE code = company_code_to_link;
    IF company_id_to_link IS NOT NULL THEN
      INSERT INTO public.company_users (company_id, user_id, role)
      VALUES (company_id_to_link, NEW.id, 'employee');
    END IF;
  END IF;
  
  -- Link profile to employee record if employee_id is provided
  employee_id_to_link := (NEW.raw_user_meta_data->>'employee_id')::UUID;
  IF employee_id_to_link IS NOT NULL THEN
    -- Update the profile with the employee_id
    UPDATE public.profiles
    SET employee_id = employee_id_to_link
    WHERE id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$function$
