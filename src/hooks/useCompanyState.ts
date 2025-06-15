
import { useState } from "react";
import { Company, UserCompanyAccess } from "@/types/company";

export const useCompanyState = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [userCompanies, setUserCompanies] = useState<UserCompanyAccess[]>([]);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  return {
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
  };
};
