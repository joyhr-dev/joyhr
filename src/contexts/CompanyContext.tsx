import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Company, UserCompanyAccess } from "@/types/company";
import { fetchUserCompanies, createCompany } from "@/services/companyService";

interface CompanyContextType {
  companies: Company[];
  userCompanies: UserCompanyAccess[];
  currentCompany: Company | null;
  isLoading: boolean;
  error: string | null;
  switchCompany: (company: Company) => void;
  createCompany: (companyData: Partial<Company>) => Promise<Company>;
  refreshCompanies: () => Promise<void>;
}

const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

export const useCompanyContext = () => {
  const context = useContext(CompanyContext);
  if (context === undefined) {
    throw new Error('useCompanyContext must be used within a CompanyProvider');
  }
  return context;
};

interface CompanyProviderProps {
  children: React.ReactNode;
}

export const CompanyProvider: React.FC<CompanyProviderProps> = ({ children }) => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [userCompanies, setUserCompanies] = useState<UserCompanyAccess[]>([]);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasInitialized, setHasInitialized] = useState(false);
  
  const { toast } = useToast();

  const switchCompany = (company: Company) => {
    setCurrentCompany(company);
    toast({
      title: "Company Switched",
      description: `Now viewing ${company.name}`,
    });
  };

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log("No authenticated user found");
        setIsLoading(false);
        return;
      }

      // Check if user is system_admin
      const { data: systemAdminRole, error: systemAdminError } = await supabase
        .from('system_admin_roles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (systemAdminError && systemAdminError.code !== 'PGRST116') {
        console.error("Error fetching system admin role:", systemAdminError);
        // Continue with regular user flow if system admin check fails
      }

      if (systemAdminRole) {
        
        const { data: allCompanies, error: companiesError } = await supabase
          .from('companies')
          .select('*')
          .neq('name', 'System Administration');

        if (companiesError) {
          console.error("Error fetching companies:", companiesError);
          setError("Failed to load companies");
          setIsLoading(false);
          return;
        }

        const systemAdminCompanies = allCompanies?.map(company => ({
          company_id: company.id,
          role: 'system_admin',
          company: company
        })) || [];

        setUserCompanies(systemAdminCompanies);
        setCompanies(allCompanies || []);

        // For system_admin, only set initial company on first load
        if (!hasInitialized && !currentCompany && allCompanies && allCompanies.length > 0) {
          setCurrentCompany(allCompanies[0]);
          setHasInitialized(true);
        }
      } else {
        // Regular user flow
        try {
          const { userCompanies: userCompaniesData, companies: companiesData } = await fetchUserCompanies(user.id);
          setUserCompanies(userCompaniesData);
          setCompanies(companiesData);

          // Set current company to the first one if not already set (only on first load)
          if (!hasInitialized && !currentCompany && companiesData && companiesData.length > 0) {
            setCurrentCompany(companiesData[0]);
            setHasInitialized(true);
          }
        } catch (fetchError) {
          console.error("Error fetching user companies:", fetchError);
          setError("Failed to load user companies");
          setIsLoading(false);
          return;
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
      await refreshCompanies();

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

  const refreshCompanies = async () => {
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
    // Only fetch data if user is authenticated
    const checkAuthAndFetch = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          await fetchData();
        } else {
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Error checking auth:", error);
        setIsLoading(false);
      }
    };

    checkAuthAndFetch();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        try {
          if (session?.user) {
            await fetchData();
          } else {
            // Clear data when user signs out
            setCompanies([]);
            setUserCompanies([]);
            setCurrentCompany(null);
            setError(null);
            setIsLoading(false);
          }
        } catch (error) {
          console.error("Error in auth state change:", error);
          setIsLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const value: CompanyContextType = {
    companies,
    userCompanies,
    currentCompany,
    isLoading,
    error,
    switchCompany,
    createCompany: handleCreateCompany,
    refreshCompanies
  };

  // Always render children, even if there's an error
  return (
    <CompanyContext.Provider value={value}>
      {children}
    </CompanyContext.Provider>
  );
};
