export interface Employee {
  id: string;
  employee_id: string;
  full_name: string;
  email?: string;
  phone?: string;
  department?: string;
  position?: string;
  job_title?: string;
  employment_type?: string;
  basic_salary: number;
  monthly_allowance?: number;
  commission?: number;
  bonus?: number;
  overtime_rate?: number;
  hire_date?: string;
  employment_status?: string;
  tax_category?: string;
  employee_category?: 'normal' | 'non_resident' | 'rep' | 'knowledge_worker' | 'c_suite';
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
  
  // Additional properties that were missing
  company_id?: string;
  resident_status?: string;
  is_disabled?: boolean;
  spouse_is_disabled?: boolean;
  special_category?: string;
  epf_rate?: number;
  months_worked?: number;
  mtd_accumulated?: number;
  epf_current_month?: number;
  mtd_accumulated_ytd?: number;
  zakat_amount?: number;
  zakat_accumulated?: number;
  socso_category?: string;
  hrdc_rate?: number;
  
  // Additional fields for allowances and deductions
  allowances?: number;
  deductions?: number;
  
  // New fields added for comprehensive Python payload mapping
  voluntary_epf?: number;
  ytd_levy?: number;
  current_month_levy?: number;
  children_studying_8k?: number;
  disabled_children?: number;
  disabled_children_studying?: number;
  ytd_additional_reliefs?: number;
  current_additional_reliefs?: number;
  current_additional_income?: number;
  current_bik?: number;
  ytd_socso?: number;
  current_month_socso?: number;
}

export interface AllowanceType {
  id: string;
  company_id: string;
  name: string;
  description?: string;
  is_taxable: boolean;
  include_in_epf: boolean;
  include_in_socso: boolean;
  include_in_eis: boolean;
  include_in_hrdc: boolean;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

// New interface for employee allowance entries
export interface EmployeeAllowance {
  id: string;
  employee_id: string;
  company_id: string;
  allowance_type_id: string;
  allowance_type_name: string;
  amount: number;
  effective_date: string;
  end_date?: string;
  is_active: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Interface for allowance summary
export interface AllowanceSummary {
  total_amount: number;
  breakdown: {
    [allowanceTypeId: string]: {
      name: string;
      amount: number;
      is_taxable: boolean;
      include_in_epf: boolean;
      include_in_socso: boolean;
      include_in_eis: boolean;
      include_in_hrdc: boolean;
    };
  };
}

// New interface for additional income types
export interface AdditionalIncomeType {
  id: string;
  name: string;
  description?: string;
  is_taxable: boolean;
  include_in_epf: boolean;
  include_in_socso: boolean;
  include_in_eis: boolean;
  include_in_hrdc: boolean;
  category: 'bonus' | 'commission' | 'directors_fee' | 'others';
}

// New interface for additional income entry
export interface AdditionalIncomeEntry {
  type: string;
  amount: number;
  notes?: string;
  category: 'bonus' | 'commission' | 'directors_fee' | 'others';
}

// Enhanced Python calculation details interface with breakdown support
export interface PythonCalculationDetails {
  p_reg: number;
  p_reg_annual: number;
  mtd_current: number;
  pcb_A: number;
  pcb_B: number;
  p_add: number;
  p_add_annual: number;
  pcb_C: number;
  final_mtd: number; // Python server returns 'final_mtd'
  K: number;
  K1: number;
  K2: number;
}

// New breakdown structure from Python response
export interface PythonCalculationBreakdown {
  individual_relief: number;
  spouse_relief: number;
  children_relief: number;
  additional_reliefs: number;
  socso_relief: number;
  total_reliefs: number;
  p_reg: number;
  p_reg_annual: number;
  pcb_A: number;
  pcb_B: number;
  pcb_C: number;
  K: number;
  K1: number;
  K2: number;
  Kt?: number;
}

// Enhanced Python response structure
export interface PythonResponse {
  final_mtd: number; // Python server returns 'final_mtd'
  p_reg: number;
  p_reg_annual: number;
  pcb_A: number;
  netpcb_A: number;
  pcb_A_annual: number;
  p_add: number;
  p_add_annual: number;
  pcb_add_annual: number;
  breakdown: PythonCalculationBreakdown;
}

export interface PayrollEntry {
  id?: string;
  employee_id: string;
  employee_name: string;
  department: string;
  basic_salary: number;
  commission: number; // Keep for backward compatibility
  bonus: number;
  overtime_hours: number;
  overtime_rate: number;
  overtime_amount: number;
  gross_pay: number;
  net_pay: number;
  
  // Make allowances and deductions required with default empty object
  allowances: { [key: string]: number };
  deductions: { [key: string]: number };
  
  // New additional income structure
  additional_income: AdditionalIncomeEntry[];
  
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
  
  tax_category?: string;
  employee_category?: string;
  useEnhancedEpfForBonus?: boolean;
  
  // Enhanced Python MTD calculation details
  python_calculation_details?: PythonCalculationDetails;
  
  // Enhanced Python response with breakdown
  python_response?: PythonResponse | any; // Keep 'any' for backward compatibility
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
  notes?: string;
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

// Fix EPFCategory and AgeGroup as string literal types
export type EPFCategory = 'malaysian' | 'non_malaysian_pr' | 'non_malaysian_registered_before_1998' | 'non_malaysian_registered_after_1998';
export type AgeGroup = 'below_60' | 'above_60';

// EPF-related types
export interface EPFCalculationResult {
  employeeContribution: number;
  employerContribution: number;
  totalContribution: number;
  rate?: number;
  category: EPFCategory;
  ageGroup: AgeGroup;
}

export interface EPFContributionData {
  salary_range_min: number;
  salary_range_max: number;
  employee_contribution: number;
  employer_contribution: number;
  total_contribution: number;
  category?: EPFCategory;
  age_group?: AgeGroup;
  Salary_Min?: string;
  Salary_Max?: string | null;
  Employee_Contribution?: string;
  Employer_Contribution?: string;
  Total_Contribution?: string;
  contribution_type?: string;
}

// Updated EmployeePayrollData to include the missing properties
export interface EmployeePayrollData {
  employee: Employee;
  employee_id: string;
  employee_name: string;
  department: string;
  basic_salary: number;
  allowances: { [key: string]: number };
  deductions: { [key: string]: number };
  bonus: number;
  commission: number; // Keep for backward compatibility
  overtime_hours: number;
  overtime_rate: number;
  overtime_amount: number;
  // New additional income structure
  additional_income: AdditionalIncomeEntry[];
  gross_pay: number;
  statutory_deductions: {
    epf: number;
    socso: number;
    eis: number;
    hrdc: number;
    mtd: number;
  };
  net_pay: number;
}

// New interface for monthly data tracking
export interface MonthlyDataEntry {
  month: number; // 1-12
  year: number;
  amount: number;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

// New interface for YTD tracking
export interface YTDTrackingData {
  employee_id: string;
  year: number;
  ytd_income: MonthlyDataEntry[];
  ytd_epf: MonthlyDataEntry[];
  ytd_mtd: MonthlyDataEntry[];
  ytd_zakat: MonthlyDataEntry[];
  ytd_levy: MonthlyDataEntry[];
  ytd_additional_reliefs: MonthlyDataEntry[];
  ytd_socso: MonthlyDataEntry[];
  current_month_zakat: number;
  current_month_levy: number;
  current_month_socso: number;
  current_additional_reliefs: number;
  created_at?: string;
  updated_at?: string;
}

// New interface for employee family information
export interface EmployeeFamilyInfo {
  employee_id: string;
  is_married: boolean;
  spouse_is_working: boolean;
  children_u18: number;
  children_studying_8k: number;
  disabled_children: number;
  disabled_children_studying: number;
  created_at?: string;
  updated_at?: string;
}

// New interface for employee salary details
export interface EmployeeSalaryDetails {
  employee_id: string;
  basic_salary: number;
  monthly_allowances: { [key: string]: number }; // allowance_type: amount
  allowance_types: string[]; // List of allowance types
  created_at?: string;
  updated_at?: string;
}

// New interface for benefits in kind
export interface BenefitsInKind {
  employee_id: string;
  month: number;
  year: number;
  bik_amount: number;
  vola_amount: number;
  total_amount: number; // bik + vola
  notes?: string;
  created_at?: string;
  updated_at?: string;
}
