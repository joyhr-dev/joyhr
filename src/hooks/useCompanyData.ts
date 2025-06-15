
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Company {
  id: string;
  name: string;
  code: string;
  description: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postcode: string | null;
  country: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  registration_number: string | null;
  tax_number: string | null;
  logo_url: string | null;
  settings: any;
  is_active: boolean | null;
  created_by: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface CompanyUser {
  id: string;
  company_id: string;
  user_id: string;
  role: string;
  is_active: boolean | null;
  joined_at: string | null;
  created_by: string | null;
}

export interface UserCompanyAccess {
  company_id: string;
  role: string;
  company?: Company;
}

export const useCompanyData = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [userCompanies, setUserCompanies] = useState<UserCompanyAccess[]>([]);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchUserCompanies = async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log("Fetching user companies...");

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated");
      }

      // Get user's company access using the security definer function
      const { data: companyAccess, error: accessError } = await supabase
        .rpc('get_user_companies', { check_user_id: user.id });

      if (accessError) {
        console.error("Error fetching user companies:", accessError);
        throw accessError;
      }

      console.log("User company access:", companyAccess);

      if (!companyAccess || companyAccess.length === 0) {
        console.log("No company access found for user");
        setUserCompanies([]);
        setCurrentCompany(null);
        return;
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

      setUserCompanies(userCompaniesWithDetails);
      setCompanies(companiesData || []);

      // Set current company to the first one if not already set
      if (!currentCompany && companiesData && companiesData.length > 0) {
        setCurrentCompany(companiesData[0]);
      }

    } catch (error: any) {
      console.error("Failed to fetch user companies:", error);
      setError(error.message);
      toast({
        title: "Error",
        description: "Failed to load company data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createCompany = async (companyData: Partial<Company>) => {
    try {
      setIsLoading(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated");
      }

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
        created_by: user.id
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
          user_id: user.id,
          role: 'company_admin',
          created_by: user.id
        });

      if (userError) throw userError;

      toast({
        title: "Company Created",
        description: `${companyData.name} has been successfully created.`,
      });

      // Refresh company data
      await fetchUserCompanies();

      return newCompany;
    } catch (error: any) {
      console.error("Failed to create company:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create company.",
        variant: "destructive",
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const switchCompany = (company: Company) => {
    setCurrentCompany(company);
    toast({
      title: "Company Switched",
      description: `Now viewing ${company.name}`,
    });
  };

  useEffect(() => {
    fetchUserCompanies();
  }, []);

  return {
    companies,
    userCompanies,
    currentCompany,
    isLoading,
    error,
    createCompany,
    switchCompany,
    refreshCompanies: fetchUserCompanies
  };
};
