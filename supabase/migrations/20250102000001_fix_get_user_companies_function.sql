-- Fix the get_user_companies function to work with user_roles table
CREATE OR REPLACE FUNCTION public.get_user_companies(check_user_id UUID)
RETURNS TABLE(company_id UUID, role TEXT)
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT ur.company_id, ur.role 
  FROM public.user_roles ur 
  WHERE ur.user_id = check_user_id;
$$;

-- Also create a version that includes company details for the frontend
CREATE OR REPLACE FUNCTION public.get_user_companies_with_details(check_user_id UUID)
RETURNS TABLE(
  company_id UUID, 
  company_name TEXT, 
  company_code TEXT, 
  role TEXT
)
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT 
    ur.company_id, 
    c.name as company_name, 
    c.code as company_code, 
    ur.role 
  FROM public.user_roles ur 
  JOIN public.companies c ON ur.company_id = c.id
  WHERE ur.user_id = check_user_id;
$$;









