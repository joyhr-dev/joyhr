import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useSimpleAuth } from './SimpleAuthContext';

interface Company {
  id: string;
  name: string;
  code: string;
  description?: string;
  country?: string;
  created_at: string;
  updated_at: string;
}

interface SimpleCompanyContextType {
  companies: Company[];
  currentCompany: Company | null;
  isLoading: boolean;
  error: string | null;
  switchCompany: (company: Company) => void;
  refreshCompanies: () => Promise<void>;
}

const SimpleCompanyContext = createContext<SimpleCompanyContextType | undefined>(undefined);

export const useSimpleCompany = () => {
  const context = useContext(SimpleCompanyContext);
  if (context === undefined) {
    throw new Error('useSimpleCompany must be used within a SimpleCompanyProvider');
  }
  return context;
};

interface SimpleCompanyProviderProps {
  children: React.ReactNode;
}

export const SimpleCompanyProvider: React.FC<SimpleCompanyProviderProps> = ({ children }) => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { toast } = useToast();
  const { user } = useSimpleAuth();

  const switchCompany = (company: Company) => {
    setCurrentCompany(company);
    toast({
      title: "Company Switched",
      description: `Now viewing ${company.name}`,
    });
  };

  const fetchCompanies = async () => {
    if (!user) {
      setCompanies([]);
      setCurrentCompany(null);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Simplified approach - use hardcoded companies for now
      if (user.role === 'system_admin') {
        // System admin can see all companies
        const mockCompanies: Company[] = [
          {
            id: '550e8400-e29b-41d4-a716-446655440000',
            name: 'Sample Company',
            code: 'SAMPLE001',
            description: 'Sample company for testing',
            country: 'Malaysia',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ];

        setCompanies(mockCompanies);
        
        // Set first company as current if none selected
        if (!currentCompany && mockCompanies.length > 0) {
          setCurrentCompany(mockCompanies[0]);
        }
      } else {
        // Regular users get their assigned company
        const mockCompany: Company = {
          id: user.companyId || 'default-company',
          name: user.companyName || 'Your Company',
          code: 'USER001',
          description: 'Your assigned company',
          country: 'Malaysia',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        setCompanies([mockCompany]);
        setCurrentCompany(mockCompany);
      }

    } catch (error) {
      console.error('Error fetching companies:', error);
      setError('Failed to load companies');
      toast({
        title: "Error",
        description: "Failed to load companies",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const refreshCompanies = async () => {
    await fetchCompanies();
  };

  // Fetch companies when user changes
  useEffect(() => {
    fetchCompanies();
  }, [user]);

  const value: SimpleCompanyContextType = {
    companies,
    currentCompany,
    isLoading,
    error,
    switchCompany,
    refreshCompanies,
  };

  return (
    <SimpleCompanyContext.Provider value={value}>
      {children}
    </SimpleCompanyContext.Provider>
  );
};
