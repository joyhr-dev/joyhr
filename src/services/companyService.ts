
import { supabase } from "@/integrations/supabase/client";
import { Company, UserCompanyAccess } from "@/types/company";

export const fetchUserCompanies = async (userId: string): Promise<{ 
  userCompanies: UserCompanyAccess[], 
  companies: Company[] 
}> => {
  console.log("Fetching user companies...");

  // Get user's company access using the security definer function
  const { data: companyAccess, error: accessError } = await supabase
    .rpc('get_user_companies', { check_user_id: userId });

  if (accessError) {
    console.error("Error fetching user companies:", accessError);
    throw accessError;
  }

  console.log("User company access:", companyAccess);

  if (!companyAccess || companyAccess.length === 0) {
    console.log("No company access found for user");
    return { userCompanies: [], companies: [] };
  }

  // Fetch company details for each company the user has access to
  const companyIds = companyAccess.map((access: any) => access.company_id);
  const { data: companiesData, error: companiesError } = await supabase
    .from('companies')
    .select('*')
    .in('id', companyIds)
    .eq('is_active', true);

  if (companiesError) {
    console.error("Error fetching companies:", companiesError);
    throw companiesError;
  }

  console.log("Companies data:", companiesData);

  // Combine access info with company data
  const userCompaniesWithDetails: UserCompanyAccess[] = companyAccess.map((access: any) => ({
    company_id: access.company_id,
    role: access.role,
    company: companiesData?.find((company: Company) => company.id === access.company_id)
  }));

  return {
    userCompanies: userCompaniesWithDetails,
    companies: companiesData || []
  };
};

export const createCompany = async (companyData: Partial<Company>, userId: string): Promise<Company> => {
  // Ensure required fields are present
  const companyInsertData = {
    name: companyData.name || '',
    code: companyData.code || '',
    description: companyData.description || null,
    address: companyData.address || null,
    city: companyData.city || null,
    state: companyData.state || null,
    postcode: companyData.postcode || null,
    country: companyData.country || 'Malaysia',
    phone: companyData.phone || null,
    email: companyData.email || null,
    website: companyData.website || null,
    registration_number: companyData.registration_number || null,
    tax_number: companyData.tax_number || null,
    logo_url: companyData.logo_url || null,
    settings: companyData.settings || {},
    is_active: companyData.is_active ?? true,
    created_by: userId
  };

  // Create the company
  const { data: newCompany, error: companyError } = await supabase
    .from('companies')
    .insert(companyInsertData)
    .select()
    .single();

  if (companyError) throw companyError;

  // Add the user as a company admin
  const { error: userError } = await supabase
    .from('company_users')
    .insert({
      company_id: newCompany.id,
      user_id: userId,
      role: 'company_admin',
      created_by: userId
    });

  if (userError) throw userError;

  return newCompany;
};
