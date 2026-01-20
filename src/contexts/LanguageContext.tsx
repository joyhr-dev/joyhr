import React, { createContext, useContext, ReactNode } from 'react';

interface Translations {
  nav: {
    dashboard: string;
    people: string;
    payroll: string;
    attendance: string;
    leave: string;
    groups: string;
    reports: string;
    users: string;
    'company-settings': string;
    'system-management': string;
    'company-management': string;
  };
  [key: string]: any;
}

const defaultTranslations: Translations = {
  nav: {
    dashboard: 'Dashboard',
    people: 'People',
    payroll: 'Payroll',
    attendance: 'Attendance',
    leave: 'Leave',
    groups: 'Groups',
    reports: 'Reports',
    users: 'Users',
    'company-settings': 'Company Settings',
    'system-management': 'System Management',
    'company-management': 'Company Management',
  },
};

interface LanguageContextType {
  t: (key: string) => string;
  language: string;
  setLanguage: (lang: string) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider = ({ children }: LanguageProviderProps) => {
  const [language, setLanguage] = React.useState<string>('en');

  const t = (key: string): string => {
    // Support nested keys like 'nav.people'
    const keys = key.split('.');
    let value: any = defaultTranslations;
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // Return the key if translation not found
        return key;
      }
    }
    
    return typeof value === 'string' ? value : key;
  };

  return (
    <LanguageContext.Provider value={{ t, language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};



