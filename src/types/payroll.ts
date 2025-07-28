export interface Employee {
  id: string;
  employee_id: string;
  full_name: string;
  email?: string;
  phone?: string;
  department?: string;
  position?: string;
  basic_salary: number;
  monthly_allowance?: number;
  commission?: number;
  bonus?: number;
  overtime_rate?: number;
  hire_date?: string;
  employment_status?: string;
  tax_category?: string;
  employee_category?: string;
  nationality?: string;
  date_of_birth?: string;
  is_married?: boolean;
  spouse_is_working?: boolean;
  number_of_children?: number;
  children_count?: number;
  remaining_months?: number;
  ytd_salary?: number;
  epf_accumulated_ytd?: number;
  epf_monthly_contribution?: number;
  ytd_mtd?: number;
  zakat_accumulated_ytd?: number;
  zakat_current_month?: number;
  created_at?: string;
  updated_at?: string;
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
  id?: string;
  employee_id: string;
  employee_name: string;
  department: string;
  basic_salary: number;
  commission: number;
  bonus: number;
  overtime_hours: number;
  overtime_rate: number;
  overtime_amount: number;
  gross_pay: number;
  net_pay: number;
  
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
    mtd: number;
  };
  
  tax_category?: string;
  employee_category?: string;
  useEnhancedEpfForBonus?: boolean;
  
  // Python MTD calculation details
  python_calculation_details?: {
    p_reg: number;
    p_reg_annual: number;
    mtd_current: number;
    pcb_A: number;
    pcb_B: number;
    p_add: number;
    p_add_annual: number;
    pcb_C: number;
    mtd_final: number;
    K: number;
    K1: number;
    K2: number;
  };
  
  // Keep for backward compatibility
  python_response?: any;
}

export interface PayrollRun {
  id: string;
  company_id: string;
  run_name: string;
  pay_period_start: string;
  pay_period_end: string;
  pay_date: string;
  status: 'draft' | 'calculated' | 'approved' | 'paid';
  total_employees: number;
  total_gross_pay: number;
  total_net_pay: number;
  total_deductions: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface StatutoryRates {
  epf_employee_rate: number;
  epf_employer_rate: number;
  epf_enhanced_employer_rate: number;
  socso_employee_rate: number;
  socso_employer_rate: number;
  eis_employee_rate: number;
  eis_employer_rate: number;
  hrdc_rate: number;
}

export interface TaxBracket {
  min_income: number;
  max_income: number;
  rate: number;
  cumulative_tax: number;
}

export interface PayrollCalculationResult {
  employee_id: string;
  gross_pay: number;
  epf_employee: number;
  epf_employer: number;
  socso_employee: number;
  socso_employer: number;
  eis_employee: number;
  eis_employer: number;
  mtd: number;
  net_pay: number;
  total_employer_contribution: number;
}
