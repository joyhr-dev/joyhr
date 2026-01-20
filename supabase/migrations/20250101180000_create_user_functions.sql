-- Create function to get user's companies
CREATE OR REPLACE FUNCTION public.get_user_companies(check_user_id UUID)
RETURNS TABLE(company_id UUID, role TEXT)
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT cu.company_id, cu.role 
  FROM public.company_users cu 
  WHERE cu.user_id = check_user_id AND cu.is_active = true;
$$;

-- Create function to check if user has access to company
CREATE OR REPLACE FUNCTION public.user_has_company_access(check_user_id UUID, check_company_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.company_users 
    WHERE user_id = check_user_id 
    AND company_id = check_company_id 
    AND is_active = true
  );
$$;












