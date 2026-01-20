import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Company, UserCompanyAccess } from '@/types/company';
import { useDevAuth } from './DevAuthContext';
import { supabase } from '@/integrations/supabase/client';

interface DevCompanyContextType {
  companies: Company[];
  userCompanies: UserCompanyAccess[];
  currentCompany: Company | null;
  isLoading: boolean;
  error: string | null;
  switchCompany: (company: Company) => void;
  createCompany: (companyData: Partial<Company>) => Promise<Company>;
  refreshCompanies: () => Promise<void>;
}

const DevCompanyContext = createContext<DevCompanyContextType | undefined>(undefined);

export const DevCompanyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useDevAuth();

  const userCompanies: UserCompanyAccess[] = companies.map(company => ({
    id: `access-${company.id}`,
    user_id: user?.id || '',
    company_id: company.id,
    role: user?.role || 'employee',
    created_at: new Date().toISOString(),
    company: company,
  }));

  useEffect(() => {
    let cancelled = false;
    const fetchRealCompanies = async () => {
      try {
        const { data: companiesData, error: fetchError } = await supabase
          .from('companies')
          .select('*')
          .neq('code', 'SYSTEM')
          .order('created_at', { ascending: false });
        
        if (cancelled) return;
        
        if (fetchError) {
          console.error('Error fetching companies:', fetchError);
          setError('Failed to load companies');
          setCompanies([]);
          return;
        }
        
        console.log('ðŸ¢ DEV MODE: Fetched companies from database:', companiesData);
        
        if (companiesData && companiesData.length > 0) {
          setCompanies(companiesData);
          if (!currentCompany) {
            setCurrentCompany(companiesData[0]);
            console.log('ðŸ¢ DEV MODE: Auto-selected company:', companiesData[0].name);
          }
        }
      } catch (err: any) {
        if (cancelled) return;
        console.error('Error fetching companies:', err);
        setError('Failed to load companies');
        setCompanies([]);
      }
    };
    
    fetchRealCompanies();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (user && user.companyId && companies.length > 0) {
      const userCompany = companies.find(c => c.id === user.companyId);
      if (userCompany && userCompany.id !== currentCompany?.id) {
        setCurrentCompany(userCompany);
      }
    }
  }, [user, companies, currentCompany]);

  const switchCompany = (company: Company) => {
    setCurrentCompany(company);
    toast({ title: 'ðŸ”„ Company Switched', description: `Now viewing ${company.name}` });
  };

  const createCompany = async (companyData: Partial<Company>): Promise<Company> => {
    const newCompany: Company = {
      id: `dev-company-${Date.now()}`,
      name: companyData.name || 'New Company',
      code: companyData.code || `DEV${Date.now()}`,
      industry: companyData.industry,
      size: companyData.size,
      address: companyData.address,
      city: companyData.city,
      state: companyData.state,
      country: companyData.country || 'USA',
      postal_code: companyData.postal_code,
      phone: companyData.phone,
      email: companyData.email,
      website: companyData.website,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setCompanies([...companies, newCompany]);
    toast({ title: 'âœ… Company Created', description: `${newCompany.name} has been created (dev mode)` });
    return newCompany;
  };

  const refreshCompanies = async () => {
    try {
      const { data: companiesData, error: fetchError } = await supabase
        .from('companies')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (fetchError) {
        console.error('Error refreshing companies:', fetchError);
        return;
      }
      
      setCompanies(companiesData || []);
    } catch (err) {
      console.error('Error in refreshCompanies:', err);
    }
  };

  const value: DevCompanyContextType = {
    companies,
    userCompanies,
    currentCompany,
    isLoading,
    error,
    switchCompany,
    createCompany,
    refreshCompanies,
  };

  return <DevCompanyContext.Provider value={value}>{children}</DevCompanyContext.Provider>;
};

export const useDevCompany = () => {
  const context = useContext(DevCompanyContext);
  if (context === undefined) {
    throw new Error('useDevCompany must be used within a DevCompanyProvider');
  }
  return context;
};

export const useCompanyContext = useDevCompany;