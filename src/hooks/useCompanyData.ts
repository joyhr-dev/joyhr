
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Company } from "@/types/company";
import { fetchUserCompanies, createCompany } from "@/services/companyService";
import { useCompanyState } from "@/hooks/useCompanyState";

export const useCompanyData = () => {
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
  
  const { toast } = useToast();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated");
      }

      const { userCompanies: userCompaniesData, companies: companiesData } = await fetchUserCompanies(user.id);

      console.log('🔍 useCompanyData fetchData result:', {
        userCompanies: userCompaniesData,
        companies: companiesData,
        currentCompany
      });

      setUserCompanies(userCompaniesData);
      setCompanies(companiesData);

      // Set current company to the first one if not already set
      if (!currentCompany && companiesData && companiesData.length > 0) {
        console.log('🔍 Setting current company to:', companiesData[0]);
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

      // Refresh company data
      await fetchData();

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
    fetchData();
  }, []);

  return {
    companies,
    userCompanies,
    currentCompany,
    isLoading,
    error,
    createCompany: handleCreateCompany,
    switchCompany,
    refreshCompanies: fetchData
  };
};

// Re-export types for backward compatibility
export type { Company, CompanyUser, UserCompanyAccess } from "@/types/company";
