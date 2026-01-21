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
  end_date?: string | null;
  employment_type: string | null;
  employment_status?: string | null;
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
  allowance_type?: string | null;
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
  // Enhanced MTD fields - now using database fields directly
  is_married?: boolean;
  spouse_is_working?: boolean;
  number_of_children?: number;
  // New family information fields for Python MTD calculation
  children_u18?: number;
  children_studying_8k?: number;
  disabled_children?: number;
  disabled_children_studying?: number;
  remaining_months?: number;
  mtd_accumulated?: number;
  epf_current_month?: number;
  epf_accumulated_ytd?: number;
  zakat_current_month?: number;
  zakat_accumulated_ytd?: number;
  mtd_accumulated_ytd?: number;
  zakat_amount?: number; // Keep for backward compatibility
  epf_monthly_contribution?: number; // Keep for backward compatibility
  zakat_accumulated?: number; // Keep for backward compatibility
  is_disabled?: boolean;
  spouse_is_disabled?: boolean;
  children_count?: number;
  resident_status?: 'resident' | 'non_resident';
  special_category?: 'REP' | 'KNOWLEDGE_WORKER' | null;
  tax_category?: 'KA1' | 'KA2' | 'KA3';
  employee_category?: 'RESIDENT' | 'NON_RESIDENT' | 'REP' | 'KNOWLEDGE_WORKER' | 'C_SUITE';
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
      
      // Cast the database response to our Employee interface with proper type handling
      const typedEmployees: Employee[] = (data || []).map(emp => ({
        ...emp,
        resident_status: (emp.resident_status as 'resident' | 'non_resident') || 'resident',
        tax_category: (emp.tax_category as 'KA1' | 'KA2' | 'KA3') || 'KA1',
        special_category: emp.special_category as 'REP' | 'KNOWLEDGE_WORKER' | null,
        employee_category: (emp.employee_category as 'RESIDENT' | 'NON_RESIDENT' | 'REP' | 'KNOWLEDGE_WORKER' | 'C_SUITE') || 'RESIDENT'
      }));
      
      setEmployees(typedEmployees);

      // Calculate statistics
      const totalEmployees = typedEmployees?.length || 0;
      const activeEmployees = typedEmployees?.filter(emp => {
        // Consider employee active if start_date is in the past and within probation period
        const startDate = new Date(emp.start_date);
        const today = new Date();
        return startDate <= today;
      }).length || 0;

      const onProbation = typedEmployees?.filter(emp => {
        const startDate = new Date(emp.start_date);
        const today = new Date();
        const probationPeriod = emp.probation_period || 3; // months
        const probationEndDate = new Date(startDate);
        probationEndDate.setMonth(startDate.getMonth() + probationPeriod);
        return startDate <= today && today <= probationEndDate;
      }).length || 0;

      // Calculate department statistics
      const departmentCounts = typedEmployees?.reduce((acc, emp) => {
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
