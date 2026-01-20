
import { supabase } from "@/integrations/supabase/client";
import { Company, UserCompanyAccess } from "@/types/company";

export const fetchUserCompanies = async (userId: string): Promise<{ 
  userCompanies: UserCompanyAccess[], 
  companies: Company[] 
}> => {
  console.log("Fetching user companies...");

  // First, check if user is a system admin
  const { data: systemAdminRole, error: systemAdminError } = await supabase
    .from('system_admin_roles')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .single();

  if (systemAdminError && systemAdminError.code !== 'PGRST116') {
    console.error("Error checking system admin role:", systemAdminError);
    throw systemAdminError;
  }

  // If user is system admin, fetch all companies
  if (systemAdminRole) {
    console.log("User is system admin, fetching all companies");
    const { data: allCompanies, error: companiesError } = await supabase
      .from('companies')
      .select('*');

    if (companiesError) {
      console.error("Error fetching all companies:", companiesError);
      throw companiesError;
    }

    console.log("All companies for system admin:", allCompanies);

    // Create user company access entries for all companies
    const userCompaniesWithDetails: UserCompanyAccess[] = allCompanies?.map((company: Company) => ({
      company_id: company.id,
      role: 'system_admin',
      company: company
    })) || [];

    return {
      userCompanies: userCompaniesWithDetails,
      companies: allCompanies || []
    };
  }

  // For regular users, get company access from company_users table
  const { data: companyAccess, error: accessError } = await supabase
    .from('company_users')
    .select('company_id, role')
    .eq('user_id', userId)
    .eq('is_active', true);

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
    .in('id', companyIds);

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
  // Validate required fields
  if (!companyData.name || !companyData.code) {
    throw new Error('Company name and code are required');
  }

  // Check if company code already exists
  const { data: existingCompany, error: checkError } = await supabase
    .from('companies')
    .select('code')
    .eq('code', companyData.code)
    .single();

  if (checkError && checkError.code !== 'PGRST116') {
    console.error('Error checking existing company:', checkError);
    throw checkError;
  }

  if (existingCompany) {
    throw new Error(`Company with code '${companyData.code}' already exists`);
  }

  // Ensure required fields are present - only use fields that exist in the companies table
  const companyInsertData = {
    name: companyData.name || '',
    code: companyData.code || ''
  };

  // Create the company
  console.log('Creating company with data:', companyInsertData);
  const { data: newCompany, error: companyError } = await supabase
    .from('companies')
    .insert(companyInsertData)
    .select()
    .single();

  if (companyError) {
    console.error('Error creating company:', companyError);
    throw companyError;
  }

  console.log('Company created successfully:', newCompany);

  // Check if user is system admin
  const { data: systemAdminRole, error: systemAdminError } = await supabase
    .from('system_admin_roles')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .single();

  // Add the user to company_users table (for both regular users and system admins)
  console.log('Adding user to company:', { company_id: newCompany.id, user_id: userId, role: 'company_admin' });
  const { error: userError } = await supabase
    .from('company_users')
    .insert({
      company_id: newCompany.id,
      user_id: userId,
      role: systemAdminRole ? 'system_admin' : 'company_admin',
      is_active: true
    });

  if (userError) {
    console.error('Error adding user to company:', userError);
    throw userError;
  }

  console.log('User added to company successfully');

  return newCompany;
};
