
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Company } from "@/types/company";
import { fetchUserCompanies, createCompany } from "@/services/companyService";
import { useCompanyState } from "@/hooks/useCompanyState";
import { DEV_MODE } from "@/config/dev.config";
import { useCompanyContext as useDevCompanyContext } from "@/hooks/useUnifiedCompany";

export const useCompanyData = () => {
  // Use the unified context which automatically chooses the right implementation
  const unifiedContext = useDevCompanyContext();
  
  // Return the unified context with backward-compatible method names
  return {
    ...unifiedContext,
    refreshCompaniesOnly: unifiedContext.refreshCompanies
  };
  
  /* 
   * The code below is kept for reference but not used when using unified context
   * The unified hook handles both dev and production modes internally
   */
   
  /* LEGACY CODE - NOT EXECUTED
  const {
    companies,
    setCompanies,
    userCompanies,
    setUserCompanies,
    currentCompany,
    setCurrentCompany,
    isLoading,
    setIsLoading,
    error,
    setError
  } = useCompanyState();
  
  const [hasInitialized, setHasInitialized] = useState(false);
  
  const { toast } = useToast();

  /* LEGACY FETCH DATA - NOT USED WITH UNIFIED CONTEXT
  const fetchData = async () => {
    console.log('🔍 fetchData called');
    try {
      setIsLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated");
      }

      // First check if user is system_admin
      const { data: systemAdminRole, error: systemAdminError } = await supabase
        .from('system_admin_roles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (systemAdminError && systemAdminError.code !== 'PGRST116') {
        console.error("Error fetching system admin role:", systemAdminError);
      }

      // If user is system_admin, fetch all companies and create global access
      if (systemAdminRole) {
        console.log('🔍 User is system_admin, fetching all companies for global access');
        
        const { data: allCompanies, error: companiesError } = await supabase
          .from('companies')
          .select('*')
          .neq('name', 'System Administration'); // Exclude any "System Administration" company

        if (companiesError) {
          throw companiesError;
        }

        // Create userCompanies structure for system_admin with global access
        const systemAdminCompanies = allCompanies?.map(company => ({
          company_id: company.id,
          role: 'system_admin',
          company: company
        })) || [];

        setUserCompanies(systemAdminCompanies);
        setCompanies(allCompanies || []);

        // For system_admin, only set initial company on first load
        if (!hasInitialized && !currentCompany && allCompanies && allCompanies.length > 0) {
          console.log('🔍 System admin: setting first company as current for convenience');
          console.log('🔍 hasInitialized:', hasInitialized);
          console.log('🔍 currentCompany:', currentCompany);
          setCurrentCompany(allCompanies[0]);
          setHasInitialized(true);
        } else {
          console.log('🔍 System admin: NOT setting initial company');
          console.log('🔍 hasInitialized:', hasInitialized);
          console.log('🔍 currentCompany:', currentCompany?.name);
        }
      } else {
        // Regular user flow - only get companies they're actually members of
        const { userCompanies: userCompaniesData, companies: companiesData } = await fetchUserCompanies(user.id);

        console.log('🔍 useCompanyData fetchData result:', {
          userCompanies: userCompaniesData,
          companies: companiesData,
          currentCompany
        });

        setUserCompanies(userCompaniesData);
        setCompanies(companiesData);

        // Set current company to the first one if not already set (only on first load)
        if (!hasInitialized && !currentCompany && companiesData && companiesData.length > 0) {
          console.log('🔍 Setting current company to:', companiesData[0]);
          setCurrentCompany(companiesData[0]);
          setHasInitialized(true);
        }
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

  const handleCreateCompany = async (companyData: Partial<Company>) => {
    try {
      setIsLoading(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated");
      }

      const newCompany = await createCompany(companyData, user.id);

      toast({
        title: "Company Created",
        description: `${companyData.name} has been successfully created.`,
      });

      // Refresh company data without resetting current company
      await refreshCompaniesOnly();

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
    console.log('🔍 switchCompany called with:', company.name, company.id);
    console.log('🔍 Before switch - currentCompany:', currentCompany?.name, currentCompany?.id);
    setCurrentCompany(company);
    console.log('🔍 After setCurrentCompany call');
    toast({
      title: "Company Switched",
      description: `Now viewing ${company.name}`,
    });
  };

  const refreshCompaniesOnly = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated");
      }

      // Check if user is system_admin
      const { data: systemAdminRole, error: systemAdminError } = await supabase
        .from('system_admin_roles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (systemAdminRole) {
        // For system_admin, fetch all companies without changing current company
        const { data: allCompanies, error: companiesError } = await supabase
          .from('companies')
          .select('*')
          .neq('name', 'System Administration');

        if (companiesError) {
          throw companiesError;
        }

        const systemAdminCompanies = allCompanies?.map(company => ({
          company_id: company.id,
          role: 'system_admin',
          company: company
        })) || [];

        setUserCompanies(systemAdminCompanies);
        setCompanies(allCompanies || []);
      } else {
        // Regular user flow
        const { userCompanies: userCompaniesData, companies: companiesData } = await fetchUserCompanies(user.id);
        setUserCompanies(userCompaniesData);
        setCompanies(companiesData);
      }
    } catch (error: any) {
      console.error("Failed to refresh companies:", error);
      setError(error.message);
    }
  };

  useEffect(() => {
    console.log('🔍 useCompanyData useEffect called');
    fetchData();
  }, []);

  // Add a useEffect to track currentCompany changes
  useEffect(() => {
    console.log('🔍 currentCompany changed to:', currentCompany?.name, currentCompany?.id);
  }, [currentCompany]);

  // This return is never reached because we return early above
  return {
    companies: [],
    userCompanies: [],
    currentCompany: null,
    isLoading: false,
    error: null,
    createCompany: async () => {} as any,
    switchCompany: () => {},
    refreshCompanies: async () => {},
    refreshCompaniesOnly: async () => {}
  };
  END LEGACY CODE */
};

// Re-export types for backward compatibility
export type { Company, CompanyUser, UserCompanyAccess } from "@/types/company";
