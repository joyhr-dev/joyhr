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
  epf_rate: number;
  ytd_salary: number;
  ytd_mtd: number;
  months_worked: number;
}

export interface MTDCalculationResult {
  normal_mtd: number;
  additional_mtd: number;
  total_mtd: number;
  estimated_annual_income: number;
  taxable_income: number;
  tax_bracket_used: string;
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
}

export interface TaxReliefConfig {
  individual: number;
  spouse: number;
  child: number;
  disabled_self: number;
  disabled_spouse: number;
  epf_cap: number;
}