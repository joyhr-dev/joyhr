import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Employee {
  id: string;
  employee_id: string | null;
  full_name: string;
  ic_number: string | null;
  passport_number: string | null;
  date_of_birth: string | null;
  gender: string | null;
  nationality: string | null;
  marital_status: string | null;
  race: string | null;
  religion: string | null;
  job_title: string;
  department: string;
  start_date: string;
  employment_type: string | null;
  probation_period: number | null;
  reporting_manager: string | null;
  work_location: string | null;
  epf_number: string | null;
  socso_number: string | null;
  eis_number: string | null;
  tax_number: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postcode: string | null;
  phone: string | null;
  email: string | null;
  emergency_contact_name: string | null;
  emergency_contact_relation: string | null;
  emergency_contact_phone: string | null;
  bank_name: string | null;
  account_number: string | null;
  basic_salary: number | null;
  allowances: number | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  epf_category: string | null;
  epf_age_group: string | null;
  epf_category_override: boolean | null;
  epf_rate: number | null;
  eis_rate: number | null;
  hrdc_rate: number | null;
  socso_category: string | null;
  tax_exemption_status: string | null;
  epf_registration_date: string | null;
  statutory_notes: string | null;
  company_id: string | null;
  // New MTD calculation fields
  ytd_salary?: number;
  ytd_mtd?: number;
  months_worked?: number;
}

export interface EmployeeStats {
  totalEmployees: number;
  activeEmployees: number;
  onProbation: number;
  departments: number;
  departmentData: Array<{
    name: string;
    count: number;
    color: string;
  }>;
}

export const useEmployeeData = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [stats, setStats] = useState<EmployeeStats>({
    totalEmployees: 0,
    activeEmployees: 0,
    onProbation: 0,
    departments: 0,
    departmentData: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchEmployees = async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log("Fetching employees from database...");

      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Error fetching employees:", error);
        throw error;
      }

      console.log("Fetched employees:", data);
      setEmployees(data || []);

      // Calculate statistics
      const totalEmployees = data?.length || 0;
      const activeEmployees = data?.filter(emp => {
        // Consider employee active if start_date is in the past and within probation period
        const startDate = new Date(emp.start_date);
        const today = new Date();
        return startDate <= today;
      }).length || 0;

      const onProbation = data?.filter(emp => {
        const startDate = new Date(emp.start_date);
        const today = new Date();
        const probationPeriod = emp.probation_period || 3; // months
        const probationEndDate = new Date(startDate);
        probationEndDate.setMonth(startDate.getMonth() + probationPeriod);
        return startDate <= today && today <= probationEndDate;
      }).length || 0;

      // Calculate department statistics
      const departmentCounts = data?.reduce((acc, emp) => {
        acc[emp.department] = (acc[emp.department] || 0) + 1;
        return acc;
      }, {} as Record<string, number>) || {};

      const departmentColors = ['#3b82f6', '#8b5cf6', '#f59e0b', '#22c55e', '#ef4444', '#06b6d4'];
      const departmentData = Object.entries(departmentCounts).map(([name, count], index) => ({
        name,
        count,
        color: departmentColors[index % departmentColors.length]
      }));

      setStats({
        totalEmployees,
        activeEmployees,
        onProbation,
        departments: Object.keys(departmentCounts).length,
        departmentData
      });

    } catch (error: any) {
      console.error("Failed to fetch employees:", error);
      setError(error.message);
      toast({
        title: "Error",
        description: "Failed to load employee data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const refreshEmployees = () => {
    fetchEmployees();
  };

  return {
    employees,
    stats,
    isLoading,
    error,
    refreshEmployees
  };
};
