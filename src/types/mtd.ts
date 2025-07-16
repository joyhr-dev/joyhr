
// MTD calculation types for LHDN 2025 compliance

export interface MTDEmployee {
  id: string;
  basic_salary: number;
  tax_category: 'KA1' | 'KA2' | 'KA3';
  children_count: number;
  is_disabled: boolean;
  spouse_is_disabled: boolean;
  resident_status: 'resident' | 'non_resident';
  special_category?: 'REP' | 'KNOWLEDGE_WORKER' | null;
  employee_category?: 'RESIDENT' | 'NON_RESIDENT' | 'REP' | 'KNOWLEDGE_WORKER' | 'C_SUITE';
  epf_rate: number;
  ytd_salary: number;
  ytd_mtd: number;
  months_worked: number;
  // Enhanced fields using database column names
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
}

export interface MTDCalculationResult {
  normal_mtd: number;
  additional_mtd: number;
  total_mtd: number;
  estimated_annual_income: number;
  taxable_income: number;
  tax_bracket_used: string;
  employee_category_used: string;
  category_multiplier: number;
  epf_calculation: {
    current_epf: number;
    ytd_epf: number;
    remaining_epf_capacity: number;
    future_epf_estimate: number;
  };
  breakdown: {
    reliefs_applied: Record<string, number>;
    months_remaining: number;
    annual_tax: number;
    remaining_tax: number;
  };
  // Enhanced result fields
  gross_monthly_income: number;
  chargeable_income: number;
  annual_tax_liability: number;
  effective_tax_rate: number;
  relief_breakdown: {
    individual_relief: number;
    spouse_relief: number;
    child_relief: number;
    disabled_self_relief: number;
    disabled_spouse_relief: number;
    epf_relief: number;
    life_insurance_relief: number;
    total_applied: number;
  };
  zakat_monthly: number;
  zakat_ytd: number;
  calculation_notes: string[];
}

export interface TaxReliefConfig {
  individual: number;
  spouse: number;
  child: number;
  disabled_self: number;
  disabled_spouse: number;
  epf_cap: number;
  life_insurance: number;
  education: number;
  medical: number;
  parent_care: number;
  equipment_purchase: number;
  books_and_journals: number;
  sports_equipment: number;
}

export interface ProgressiveTaxBracket {
  id: number;
  rate_type: 'annual' | 'monthly';
  chargeable_income_min: number;
  chargeable_income_max: number | null;
  tax_rate: number;
  created_at: string;
}

export interface MTDCalculationInput {
  employee: MTDEmployee;
  month: number;
  year: number;
  current_gross_salary?: number;
  bonus_this_month?: number;
  allowances_this_month?: number;
  other_benefits?: number;
}

// Updated employee category tax rates - no longer using multipliers
export const EMPLOYEE_CATEGORY_TAX_RATES = {
  'RESIDENT': {
    rate: 'progressive', // Uses mtd_tax_brackets_2025 table
    description: 'Resident employee taxed according to progressive tax rates from mtd_tax_brackets_2025 table'
  },
  'NON_RESIDENT': {
    rate: 'progressive', // Non-residents also use progressive rates
    description: 'Non-resident employee taxed according to progressive tax rates'
  },
  'REP': {
    rate: 0.15, // 15% flat rate
    description: 'An approved employee under the REP is an expert in a field specified by the Minister and shall be taxed at the rate of 15% on chargeable income for five (5) consecutive years of assessment. If chargeable income does not exceed RM35,000, the employee is eligible for self and spouse rebate of RM400, respectively.'
  },
  'KNOWLEDGE_WORKER': {
    rate: 0.15, // 15% flat rate
    description: 'A qualified knowledge worker shall be taxed at the rate of 15% on chargeable income from employment with a designated company engaged in qualifying activities as approved by the Minister. If chargeable income does not exceed RM35,000, the employee is eligible for self and spouse rebate of RM400, respectively.'
  },
  'C_SUITE': {
    rate: 0.15, // 15% flat rate
    description: 'A resident employee who is not a citizen and holds C Suite position in the company as approved by the Minister shall be taxed at the rate of 15% on chargeable income.'
  }
} as const;

// Legacy multipliers - kept for backward compatibility but no longer used
export const EMPLOYEE_CATEGORY_MULTIPLIERS = {
  'RESIDENT': 1.0,
  'NON_RESIDENT': 1.0, // Changed from 1.3 to 1.0 as they now use progressive rates
  'REP': 1.0, // Changed from 0.15 to 1.0 as we now use direct tax rates
  'KNOWLEDGE_WORKER': 1.0, // Changed from 0.10 to 1.0 as we now use direct tax rates
  'C_SUITE': 1.0 // Changed from 1.2 to 1.0 as we now use direct tax rates
} as const;

export type EmployeeCategory = keyof typeof EMPLOYEE_CATEGORY_MULTIPLIERS;
