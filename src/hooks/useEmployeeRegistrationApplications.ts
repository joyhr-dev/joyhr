// Refactored: See new utility hooks. This file is now compact and uses extracted logic.

import { useState, useEffect } from "react";
import { useCompanyData } from "@/hooks/useCompanyData";
import { useFetchRegistrationApplications } from "./useFetchRegistrationApplications";
import { useReviewRegistrationApplication } from "./useReviewRegistrationApplication";

export interface RegistrationApplication {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  job_title: string;
  department: string;
  company_code: string;
  status: string;
  created_at: string;
  application_data: any;
}

export const useEmployeeRegistrationApplications = (onApplicationProcessed?: () => void) => {
  const [applications, setApplications] = useState<RegistrationApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { currentCompany } = useCompanyData();

  const fetchApplications = useFetchRegistrationApplications(currentCompany, setApplications, setIsLoading);
  const { handleApprove, handleReject } = useReviewRegistrationApplication(
    currentCompany, fetchApplications, onApplicationProcessed, setActionLoading
  );

  useEffect(() => {
    if (currentCompany) {
      fetchApplications();
    }
  }, [currentCompany, fetchApplications]);

  return { applications, isLoading, actionLoading, handleApprove, handleReject };
};
