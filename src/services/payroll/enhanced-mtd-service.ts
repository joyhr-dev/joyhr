import { supabase } from '@/integrations/supabase/client';

// Enhanced employee interface for MTD calculations
export interface EmployeeForMTD {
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

// Tax reliefs interface
export interface TaxReliefs {
  individual: number;
  spouse: number;
  child: number;
  disabled_self: number;
  disabled_spouse: number;
  epf_cap: number;
}

// MTD record interface
export interface MTDRecord {
  id?: string;
  employee_id: string;
  year: number;
  month: number;
  gross_salary: number;
  additional_remuneration: number;
  epf_contribution: number;
  mtd_amount: number;
  zakat_amount: number;
  allowable_deductions: number;
  ytd_gross: number;
  ytd_epf: number;
  ytd_mtd: number;
  ytd_zakat: number;
}

export interface ComprehensiveMTDInput {
  employee: EmployeeForMTD;
  month: number;
  year: number;
  additional_remuneration?: number;
  allowable_deductions?: number;
  zakat_amount?: number;
}

export interface ComprehensiveMTDResult {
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

export class EnhancedMTDService {
  /**
   * Calculate comprehensive MTD following LHDN 2025 guidelines
   */
  static async calculateComprehensiveMTD(input: ComprehensiveMTDInput): Promise<ComprehensiveMTDResult> {
    const { employee, month, year, additional_remuneration = 0, allowable_deductions = 0, zakat_amount = 0 } = input;

    console.log(`🔥 Enhanced MTD Calculation Started for ${employee.id}:`);
    console.log(`   Month: ${month}/${year}`);
    console.log(`   Tax Category: ${employee.tax_category}`);
    console.log(`   Basic Salary: RM${employee.basic_salary}`);

    // Handle non-resident employees (flat 30% rate)
    if (employee.resident_status === 'non_resident') {
      return this.calculateNonResidentMTD(employee, additional_remuneration);
    }

    // Handle special categories
    if (employee.special_category === 'REP') {
      return this.calculateREPMTD(employee, month, year);
    }

    if (employee.special_category === 'KNOWLEDGE_WORKER') {
      return this.calculateKnowledgeWorkerMTD(employee, month, year);
    }

    // Step 1: Get tax reliefs for the year
    const reliefs = await this.getTaxReliefs(year);
    
    // Step 2: Calculate remaining months
    const n = 12 - month;
    console.log(`📅 Remaining months (n): ${n}`);

    // Step 3: Calculate EPF components
    const epfCalculation = this.calculateEPFComponents(employee, reliefs.epf_cap, month);
    
    // Step 4: Calculate P value (annual taxable income)
    const P = this.calculatePValue(employee, reliefs, epfCalculation, n, allowable_deductions);
    
    // Step 5: Get tax bracket and calculate MTD
    const normalMTD = await this.calculateNormalMTD(P, employee.tax_category, n);
    
    // Step 6: Calculate additional remuneration MTD if applicable
    const additionalMTD = additional_remuneration > 0 
      ? await this.calculateAdditionalRemunerationMTD(employee, additional_remuneration, reliefs, month, year)
      : 0;

    // Step 7: Apply rounding rules (nearest RM0.05)
    const roundedNormalMTD = this.applyRoundingRules(normalMTD);
    const roundedAdditionalMTD = this.applyRoundingRules(additionalMTD);
    const totalMTD = roundedNormalMTD + roundedAdditionalMTD;

    return {
      normal_mtd: roundedNormalMTD,
      additional_mtd: roundedAdditionalMTD,
      total_mtd: totalMTD,
      estimated_annual_income: P + this.calculateAppliedReliefs(employee, reliefs),
      taxable_income: P,
      tax_bracket_used: await this.getTaxBracketName(P),
      epf_calculation: epfCalculation,
      breakdown: {
        reliefs_applied: this.getReliefsBreakdown(employee, reliefs),
        months_remaining: n,
        annual_tax: await this.calculateAnnualTax(P, employee.tax_category),
        remaining_tax: await this.calculateRemainingTax(P, employee.tax_category, employee.ytd_mtd)
      }
    };
  }

  /**
   * Calculate EPF components following LHDN guidelines
   */
  private static calculateEPFComponents(employee: EmployeeForMTD, epfCap: number, currentMonth: number) {
    const currentEPF = employee.basic_salary * (employee.epf_rate / 100);
    const remainingEPFCapacity = Math.max(0, epfCap - employee.ytd_salary * (employee.epf_rate / 100));
    const remainingMonths = 12 - currentMonth;
    const futureEPFEstimate = remainingMonths > 0 
      ? Math.min(currentEPF, remainingEPFCapacity / remainingMonths) 
      : 0;

    return {
      current_epf: currentEPF,
      ytd_epf: employee.ytd_salary * (employee.epf_rate / 100),
      remaining_epf_capacity: remainingEPFCapacity,
      future_epf_estimate: futureEPFEstimate
    };
  }

  /**
   * Calculate P value (annual taxable income) following LHDN formula
   */
  private static calculatePValue(
    employee: EmployeeForMTD, 
    reliefs: TaxReliefs, 
    epfCalc: any, 
    remainingMonths: number,
    allowableDeductions: number
  ): number {
    // Past component: YTD gross - YTD EPF (capped)
    const pastComponent = employee.ytd_salary - Math.min(epfCalc.ytd_epf, reliefs.epf_cap);
    
    // Current component: Current month salary - current EPF
    const currentComponent = employee.basic_salary - epfCalc.current_epf;
    
    // Future component: (Future salary - future EPF) * remaining months
    const futureComponent = (employee.basic_salary - epfCalc.future_epf_estimate) * remainingMonths;
    
    // Calculate total reliefs
    const totalReliefs = this.calculateAppliedReliefs(employee, reliefs);
    
    // P = Past + Current + Future - Reliefs - Allowable Deductions
    const P = pastComponent + currentComponent + futureComponent - totalReliefs - allowableDeductions;
    
    console.log(`📊 P Value Calculation:`);
    console.log(`   Past Component: RM${pastComponent}`);
    console.log(`   Current Component: RM${currentComponent}`);
    console.log(`   Future Component: RM${futureComponent}`);
    console.log(`   Total Reliefs: RM${totalReliefs}`);
    console.log(`   Allowable Deductions: RM${allowableDeductions}`);
    console.log(`   P Value: RM${P}`);

    return Math.max(0, P);
  }

  /**
   * Calculate applied reliefs based on employee category
   */
  private static calculateAppliedReliefs(employee: EmployeeForMTD, reliefs: TaxReliefs): number {
    let totalReliefs = reliefs.individual;

    // Add spouse relief for married categories
    if (employee.tax_category === 'KA2') {
      totalReliefs += reliefs.spouse;
    }

    // Add child relief
    totalReliefs += reliefs.child * employee.children_count;

    // Add disability reliefs
    if (employee.is_disabled) {
      totalReliefs += reliefs.disabled_self;
    }

    if (employee.spouse_is_disabled) {
      totalReliefs += reliefs.disabled_spouse;
    }

    return totalReliefs;
  }

  /**
   * Get reliefs breakdown for display
   */
  private static getReliefsBreakdown(employee: EmployeeForMTD, reliefs: TaxReliefs): Record<string, number> {
    const breakdown: Record<string, number> = {
      individual: reliefs.individual
    };

    if (employee.tax_category === 'KA2') {
      breakdown.spouse = reliefs.spouse;
    }

    if (employee.children_count > 0) {
      breakdown.children = reliefs.child * employee.children_count;
    }

    if (employee.is_disabled) {
      breakdown.disabled_self = reliefs.disabled_self;
    }

    if (employee.spouse_is_disabled) {
      breakdown.disabled_spouse = reliefs.disabled_spouse;
    }

    return breakdown;
  }

  /**
   * Calculate normal MTD using tax brackets
   */
  private static async calculateNormalMTD(P: number, taxCategory: string, remainingMonths: number): Promise<number> {
    if (P <= 0 || remainingMonths <= 0) return 0;

    const { data: brackets } = await supabase
      .from('tax_brackets')
      .select('*')
      .lte('min_income', P)
      .or(`max_income.gte.${P},max_income.is.null`)
      .order('min_income', { ascending: false })
      .limit(1);

    if (!brackets || brackets.length === 0) return 0;

    const bracket = brackets[0];
    
    // Use appropriate B value based on tax category
    const BValue = taxCategory === 'KA2' ? (bracket.base_tax * 2) : bracket.base_tax; // Simplified - should use actual B_KA2 values
    
    // MTD = ((P - M) * R + B) / (n + 1)
    const MTD = ((P - bracket.excess_over) * (bracket.rate / 100) + BValue) / (remainingMonths + 1);
    
    return Math.max(0, MTD);
  }

  /**
   * Calculate additional remuneration MTD (Page 12-14)
   */
  private static async calculateAdditionalRemunerationMTD(
    employee: EmployeeForMTD,
    additionalAmount: number,
    reliefs: TaxReliefs,
    month: number,
    year: number
  ): Promise<number> {
    // Implement 5-step process from LHDN Page 12
    // This is a simplified version - full implementation would follow LHDN's complex additional remuneration calculation
    const annualizedAdditional = additionalAmount * 12;
    const additionalTaxableIncome = annualizedAdditional - reliefs.individual * 0.1; // Simplified
    
    if (additionalTaxableIncome <= 0) return 0;
    
    // Apply same tax bracket logic but for additional income
    return await this.calculateNormalMTD(additionalTaxableIncome, employee.tax_category, 1) * 0.5; // Simplified
  }

  /**
   * Handle non-resident employees (flat 30% rate)
   */
  private static async calculateNonResidentMTD(employee: EmployeeForMTD, additionalRemuneration: number): Promise<ComprehensiveMTDResult> {
    const totalIncome = employee.basic_salary + additionalRemuneration;
    const mtdAmount = totalIncome * 0.30; // Flat 30% for non-residents

    return {
      normal_mtd: mtdAmount,
      additional_mtd: 0,
      total_mtd: mtdAmount,
      estimated_annual_income: totalIncome * 12,
      taxable_income: totalIncome * 12,
      tax_bracket_used: 'Non-Resident (30%)',
      epf_calculation: {
        current_epf: 0,
        ytd_epf: 0,
        remaining_epf_capacity: 0,
        future_epf_estimate: 0
      },
      breakdown: {
        reliefs_applied: {},
        months_remaining: 0,
        annual_tax: mtdAmount * 12,
        remaining_tax: mtdAmount * 12
      }
    };
  }

  /**
   * Handle REP employees (Page 14-18)
   */
  private static async calculateREPMTD(employee: EmployeeForMTD, month: number, year: number): Promise<ComprehensiveMTDResult> {
    // REP rate is typically 15% with specific rebates
    const repRate = 0.15;
    const mtdAmount = employee.basic_salary * repRate;

    return {
      normal_mtd: mtdAmount,
      additional_mtd: 0,
      total_mtd: mtdAmount,
      estimated_annual_income: employee.basic_salary * 12,
      taxable_income: employee.basic_salary * 12,
      tax_bracket_used: 'REP (15%)',
      epf_calculation: {
        current_epf: 0,
        ytd_epf: 0,
        remaining_epf_capacity: 0,
        future_epf_estimate: 0
      },
      breakdown: {
        reliefs_applied: {},
        months_remaining: 12 - month,
        annual_tax: mtdAmount * 12,
        remaining_tax: mtdAmount * (12 - month)
      }
    };
  }

  /**
   * Handle Knowledge Worker employees
   */
  private static async calculateKnowledgeWorkerMTD(employee: EmployeeForMTD, month: number, year: number): Promise<ComprehensiveMTDResult> {
    // Knowledge workers may have special rates or exemptions
    // This is a placeholder - actual implementation would depend on specific LHDN guidelines
    const specialRate = 0.10; // Example 10% rate
    const mtdAmount = employee.basic_salary * specialRate;

    return {
      normal_mtd: mtdAmount,
      additional_mtd: 0,
      total_mtd: mtdAmount,
      estimated_annual_income: employee.basic_salary * 12,
      taxable_income: employee.basic_salary * 12,
      tax_bracket_used: 'Knowledge Worker (10%)',
      epf_calculation: {
        current_epf: 0,
        ytd_epf: 0,
        remaining_epf_capacity: 0,
        future_epf_estimate: 0
      },
      breakdown: {
        reliefs_applied: {},
        months_remaining: 12 - month,
        annual_tax: mtdAmount * 12,
        remaining_tax: mtdAmount * (12 - month)
      }
    };
  }

  /**
   * Apply LHDN rounding rules (nearest RM0.05)
   */
  private static applyRoundingRules(amount: number): number {
    return Math.round(amount * 20) / 20;
  }

  /**
   * Get tax reliefs for a specific year
   */
  private static async getTaxReliefs(year: number): Promise<TaxReliefs> {
    const { data } = await supabase
      .from('tax_reliefs')
      .select('*')
      .eq('year', year);

    const reliefs: TaxReliefs = {
      individual: 9000,
      spouse: 4000,
      child: 2000,
      disabled_self: 7000,
      disabled_spouse: 6000,
      epf_cap: 4000
    };

    if (data) {
      data.forEach(relief => {
        switch (relief.relief_type) {
          case 'individual':
            reliefs.individual = relief.amount;
            break;
          case 'spouse':
            reliefs.spouse = relief.amount;
            break;
          case 'child':
            reliefs.child = relief.amount;
            break;
          case 'disabled_self':
            reliefs.disabled_self = relief.amount;
            break;
          case 'disabled_spouse':
            reliefs.disabled_spouse = relief.amount;
            break;
          case 'epf_cap':
            reliefs.epf_cap = relief.amount;
            break;
        }
      });
    }

    return reliefs;
  }

  /**
   * Get tax bracket name for display
   */
  private static async getTaxBracketName(taxableIncome: number): Promise<string> {
    const { data } = await supabase
      .from('tax_brackets')
      .select('category, min_income, max_income')
      .lte('min_income', taxableIncome)
      .or(`max_income.gte.${taxableIncome},max_income.is.null`)
      .order('min_income', { ascending: false })
      .limit(1)
      .single();

    if (data) {
      const maxIncome = data.max_income ? `RM${data.max_income.toLocaleString()}` : 'No Limit';
      return `${data.category} (RM${data.min_income.toLocaleString()} - ${maxIncome})`;
    }

    return 'No bracket found';
  }

  /**
   * Calculate annual tax for a given taxable income
   */
  private static async calculateAnnualTax(taxableIncome: number, taxCategory: string): Promise<number> {
    const { data } = await supabase
      .from('tax_brackets')
      .select('*')
      .lte('min_income', taxableIncome)
      .or(`max_income.gte.${taxableIncome},max_income.is.null`)
      .order('min_income', { ascending: false })
      .limit(1)
      .single();

    if (!data) return 0;

    const excessIncome = Math.max(0, taxableIncome - data.excess_over);
    const baseTax = taxCategory === 'KA2' ? (data.base_tax * 2) : data.base_tax; // Simplified
    
    return baseTax + (excessIncome * (data.rate / 100));
  }

  /**
   * Calculate remaining tax to be deducted
   */
  private static async calculateRemainingTax(taxableIncome: number, taxCategory: string, ytdMTD: number): Promise<number> {
    const annualTax = await this.calculateAnnualTax(taxableIncome, taxCategory);
    return Math.max(0, annualTax - ytdMTD);
  }

  /**
   * Save MTD record to database
   */
  static async saveMTDRecord(record: Omit<MTDRecord, 'id'>): Promise<boolean> {
    const { error } = await supabase
      .from('mtd_records')
      .upsert(record, {
        onConflict: 'employee_id,year,month'
      });

    return !error;
  }

  /**
   * Get MTD records for an employee
   */
  static async getMTDRecords(employeeId: string, year: number): Promise<MTDRecord[]> {
    const { data, error } = await supabase
      .from('mtd_records')
      .select('*')
      .eq('employee_id', employeeId)
      .eq('year', year)
      .order('month', { ascending: true });

    if (error) {
      console.error('Error fetching MTD records:', error);
      return [];
    }

    return data || [];
  }
}