export interface Employee {
  id: string;
  employee_id: string;
  full_name: string;
  basic_salary: number;
  department: string;
  job_title: string;
  employment_type: string;
  email: string;
  date_of_birth?: string;
  nationality?: string;
  company_id?: string;
  epf_rate?: number;
  socso_category?: string;
  eis_rate?: number;
  hrdc_rate?: number;
  tax_exemption_status?: string;
  ic_number?: string;
  tax_number?: string;
  epf_category?: string;
  epf_age_group?: string;
  epf_category_override?: boolean;
  tax_category?: 'KA1' | 'KA2' | 'KA3';
  children_count?: number;
  is_disabled?: boolean;
  spouse_is_disabled?: boolean;
  resident_status?: 'resident' | 'non_resident';
  special_category?: 'REP' | 'KNOWLEDGE_WORKER' | null;
  employee_category?: 'RESIDENT' | 'NON_RESIDENT' | 'REP' | 'KNOWLEDGE_WORKER' | 'C_SUITE';
  ytd_salary?: number;
  ytd_mtd?: number;
  months_worked?: number;
  // Enhanced MTD fields - now using database fields directly
  is_married?: boolean;
  spouse_is_working?: boolean;
  number_of_children?: number;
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
  // Add monthly_allowance to align with PayrollPayload structure
  monthly_allowance?: number;
}

export interface AllowanceType {
  id: string;
  name: string;
  is_taxable: boolean;
  include_in_epf: boolean;
  include_in_socso: boolean;
  include_in_eis: boolean;
  include_in_hrdc: boolean;
}

export interface PayrollEntry {
  employee_id: string;
  employee_name: string;
  department: string;
  basic_salary: number;
  commission: number;
  bonus: number;
  overtime_amount: number;
  allowances: { [key: string]: number };
  deductions: { [key: string]: number };
  statutory_deductions: {
    epf: number;
    epf_employee?: number;
    epf_employer?: number;
    socso: number;
    socso_employee?: number;
    socso_employer?: number;
    eis: number;
    eis_employee?: number;
    eis_employer?: number;
    hrdc: number;
    mtd: number;
  };
  gross_pay: number;
  net_pay: number;
  useEnhancedEpfForBonus?: boolean;
}

export interface PayrollRun {
  id: string;
  company_id: string;
  run_name: string;
  pay_period_start: string;
  pay_period_end: string;
  status: 'draft' | 'calculated' | 'preview' | 'processed';
  notes?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface EmployeePayrollData {
  employee: Employee;
  commission: number;
  bonus: number;
  overtime_amount: number;
  allowances: { [key: string]: number };
  deductions: { [key: string]: number };
}

// Updated interfaces for EPF calculation
export interface EPFContributionData {
  Salary_Min: string;
  Salary_Max: string | number;
  Employer_Contribution: string;
  Employee_Contribution: string;
  Total_Contribution: string;
  contribution_type?: string; // 'fixed', 'percentage', or 'mixed'
}

export interface EPFCalculationResult {
  employerContribution: number;
  employeeContribution: number;
  totalContribution: number;
  category: string;
  ageGroup: string;
}

export type EPFCategory = 'malaysian' | 'non_malaysian_pr' | 'non_malaysian_registered_before_1998' | 'non_malaysian_registered_after_1998';
export type AgeGroup = 'below_60' | 'above_60';
