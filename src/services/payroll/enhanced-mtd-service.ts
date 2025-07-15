
import { supabase } from '@/integrations/supabase/client';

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
  // New enhanced fields
  is_married?: boolean;
  spouse_is_working?: boolean;
  remaining_months?: number;
  mtd_accumulated?: number;
  zakat_current_month?: number;
  zakat_accumulated?: number;
  epf_accumulated_ytd?: number;
  epf_monthly_contribution?: number;
}

export interface TaxRelief {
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

export interface MTDCalculationInput {
  employee: EmployeeForMTD;
  month: number;
  year: number;
  current_gross_salary?: number;
  bonus_this_month?: number;
  allowances_this_month?: number;
  other_benefits?: number;
}

export interface ComprehensiveMTDResult {
  // Basic calculation results
  gross_monthly_income: number;
  estimated_annual_income: number;
  
  // Tax reliefs applied
  total_reliefs: number;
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
  
  // Chargeable income and tax calculation
  chargeable_income: number;
  annual_tax_liability: number;
  effective_tax_rate: number;
  
  // Monthly MTD calculation
  monthly_mtd_required: number;
  ytd_mtd_should_be: number;
  mtd_adjustment: number;
  
  // Final MTD amounts
  normal_mtd: number;
  additional_mtd: number;
  total_mtd: number;
  
  // Zakat calculation
  zakat_monthly: number;
  zakat_ytd: number;
  
  // Additional information
  months_remaining: number;
  tax_bracket_used: string;
  calculation_notes: string[];
}

export class EnhancedMTDService {
  /**
   * Calculate comprehensive MTD using LHDN 2025 progressive tax structure
   */
  static async calculateComprehensiveMTD(input: MTDCalculationInput): Promise<ComprehensiveMTDResult> {
    console.log('🔥 Enhanced MTD Calculation Started (LHDN 2025)');
    console.log('Employee:', input.employee.id);
    console.log('Tax Category:', input.employee.tax_category);
    console.log('Children Count:', input.employee.children_count);
    
    const { employee, month, year } = input;
    const monthsRemaining = Math.max(0, 12 - month);
    const calculationNotes: string[] = [];
    
    // Step 1: Calculate current gross monthly income
    const grossMonthlyIncome = this.calculateGrossMonthlyIncome(input);
    calculationNotes.push(`Gross monthly income: RM${grossMonthlyIncome.toFixed(2)}`);
    
    // Step 2: Estimate annual income
    const estimatedAnnualIncome = this.estimateAnnualIncome(employee, grossMonthlyIncome, month);
    calculationNotes.push(`Estimated annual income: RM${estimatedAnnualIncome.toFixed(2)}`);
    
    // Step 3: Calculate tax reliefs
    const reliefBreakdown = this.calculateTaxReliefs(employee, estimatedAnnualIncome);
    const totalReliefs = reliefBreakdown.total_applied;
    calculationNotes.push(`Total tax reliefs: RM${totalReliefs.toFixed(2)}`);
    
    // Step 4: Calculate chargeable income
    const chargeableIncome = Math.max(0, estimatedAnnualIncome - totalReliefs);
    calculationNotes.push(`Chargeable income: RM${chargeableIncome.toFixed(2)}`);
    
    // Step 5: Calculate annual tax liability using progressive brackets
    const { annualTax, taxBracketUsed } = await this.calculateProgressiveTax(chargeableIncome, employee.resident_status);
    const effectiveTaxRate = estimatedAnnualIncome > 0 ? (annualTax / estimatedAnnualIncome) * 100 : 0;
    calculationNotes.push(`Annual tax liability: RM${annualTax.toFixed(2)} (${effectiveTaxRate.toFixed(2)}%)`);
    
    // Step 6: Calculate monthly MTD requirements
    const monthlyMTDRequired = monthsRemaining > 0 ? annualTax / 12 : 0;
    const ytdMTDShouldBe = (annualTax / 12) * month;
    const mtdAdjustment = ytdMTDShouldBe - (employee.ytd_mtd || 0);
    
    // Step 7: Calculate final MTD amounts
    const normalMTD = Math.max(0, monthlyMTDRequired);
    const additionalMTD = Math.max(0, mtdAdjustment / Math.max(1, monthsRemaining));
    const totalMTD = normalMTD + additionalMTD;
    
    calculationNotes.push(`Monthly MTD required: RM${monthlyMTDRequired.toFixed(2)}`);
    calculationNotes.push(`Additional MTD adjustment: RM${additionalMTD.toFixed(2)}`);
    
    // Step 8: Calculate Zakat (if applicable)
    const { monthlyZakat, ytdZakat } = this.calculateZakat(employee, grossMonthlyIncome, month);
    
    return {
      gross_monthly_income: grossMonthlyIncome,
      estimated_annual_income: estimatedAnnualIncome,
      total_reliefs: totalReliefs,
      relief_breakdown: reliefBreakdown,
      chargeable_income: chargeableIncome,
      annual_tax_liability: annualTax,
      effective_tax_rate: effectiveTaxRate,
      monthly_mtd_required: monthlyMTDRequired,
      ytd_mtd_should_be: ytdMTDShouldBe,
      mtd_adjustment: mtdAdjustment,
      normal_mtd: normalMTD,
      additional_mtd: additionalMTD,
      total_mtd: totalMTD,
      zakat_monthly: monthlyZakat,
      zakat_ytd: ytdZakat,
      months_remaining: monthsRemaining,
      tax_bracket_used: taxBracketUsed,
      calculation_notes: calculationNotes
    };
  }
  
  /**
   * Calculate gross monthly income including all components
   */
  private static calculateGrossMonthlyIncome(input: MTDCalculationInput): number {
    const { employee } = input;
    let grossIncome = employee.basic_salary || 0;
    
    // Add current month additions if provided
    if (input.current_gross_salary) {
      grossIncome = input.current_gross_salary;
    }
    
    if (input.bonus_this_month) {
      grossIncome += input.bonus_this_month;
    }
    
    if (input.allowances_this_month) {
      grossIncome += input.allowances_this_month;
    }
    
    if (input.other_benefits) {
      grossIncome += input.other_benefits;
    }
    
    return grossIncome;
  }
  
  /**
   * Estimate annual income based on YTD and remaining months
   */
  private static estimateAnnualIncome(employee: EmployeeForMTD, grossMonthlyIncome: number, currentMonth: number): number {
    const ytdSalary = employee.ytd_salary || 0;
    const monthsRemaining = Math.max(0, 12 - currentMonth);
    const projectedRemainingIncome = grossMonthlyIncome * monthsRemaining;
    
    return ytdSalary + projectedRemainingIncome;
  }
  
  /**
   * Calculate all applicable tax reliefs based on LHDN 2025 rates
   */
  private static calculateTaxReliefs(employee: EmployeeForMTD, estimatedAnnualIncome: number): any {
    const reliefs: TaxRelief = {
      individual: 9000,        // Individual relief RM9,000
      spouse: 4000,           // Spouse relief RM4,000
      child: 2000,            // Child relief RM2,000 per child
      disabled_self: 7000,    // Disabled individual relief RM7,000
      disabled_spouse: 6000,  // Disabled spouse relief RM6,000
      epf_cap: 7000,          // EPF relief capped at RM7,000
      life_insurance: 3000,   // Life insurance relief RM3,000
      education: 7000,        // Education relief RM7,000
      medical: 8000,          // Medical relief RM8,000
      parent_care: 9000,      // Parent care relief RM9,000
      equipment_purchase: 10000, // Equipment purchase relief RM10,000
      books_and_journals: 1000,  // Books and journals RM1,000
      sports_equipment: 500      // Sports equipment RM500
    };
    
    let individualRelief = reliefs.individual;
    let spouseRelief = 0;
    let childRelief = 0;
    let disabledSelfRelief = 0;
    let disabledSpouseRelief = 0;
    let epfRelief = 0;
    let lifeInsuranceRelief = 0; // This would need to be calculated based on actual premiums
    
    // Individual relief (always applicable)
    // Additional disabled relief for self
    if (employee.is_disabled) {
      disabledSelfRelief = reliefs.disabled_self;
    }
    
    // Spouse relief (KA2 only - married with non-working spouse)
    if (employee.tax_category === 'KA2') {
      spouseRelief = reliefs.spouse;
      
      // Additional disabled spouse relief
      if (employee.spouse_is_disabled) {
        disabledSpouseRelief = reliefs.disabled_spouse;
      }
    }
    
    // Child relief (all categories if children exist)
    if (employee.children_count > 0) {
      childRelief = employee.children_count * reliefs.child;
    }
    
    // EPF relief (based on actual EPF contributions, capped at RM7,000)
    const estimatedAnnualEPF = (estimatedAnnualIncome * (employee.epf_rate / 100));
    epfRelief = Math.min(estimatedAnnualEPF, reliefs.epf_cap);
    
    const totalApplied = individualRelief + spouseRelief + childRelief + 
                        disabledSelfRelief + disabledSpouseRelief + epfRelief + lifeInsuranceRelief;
    
    return {
      individual_relief: individualRelief,
      spouse_relief: spouseRelief,
      child_relief: childRelief,
      disabled_self_relief: disabledSelfRelief,
      disabled_spouse_relief: disabledSpouseRelief,
      epf_relief: epfRelief,
      life_insurance_relief: lifeInsuranceRelief,
      total_applied: totalApplied
    };
  }
  
  /**
   * Calculate progressive tax using LHDN 2025 tax brackets
   */
  private static async calculateProgressiveTax(chargeableIncome: number, residentStatus: string): Promise<{ annualTax: number; taxBracketUsed: string }> {
    console.log('🧮 Progressive Tax Calculation for chargeable income:', chargeableIncome);
    
    try {
      const { data: brackets, error } = await supabase
        .from('mtd_tax_brackets_2025')
        .select('*')
        .eq('rate_type', 'annual')
        .order('chargeable_income_min', { ascending: true });
      
      if (error) {
        console.error('Error fetching tax brackets:', error);
        throw error;
      }
      
      let totalTax = 0;
      let applicableBracket = '0%';
      
      // Non-residents have different tax structure (flat 30% for most income levels)
      if (residentStatus === 'non_resident') {
        totalTax = chargeableIncome * 0.30; // 30% flat rate for non-residents
        applicableBracket = '30% (Non-Resident)';
        console.log(`Non-resident tax: ${chargeableIncome} × 30% = RM${totalTax.toFixed(2)}`);
        return { annualTax: totalTax, taxBracketUsed: applicableBracket };
      }
      
      // Progressive tax calculation for residents
      for (const bracket of brackets || []) {
        const minIncome = bracket.chargeable_income_min;
        const maxIncome = bracket.chargeable_income_max;
        const rate = bracket.tax_rate / 100;
        
        if (chargeableIncome <= minIncome) {
          break;
        }
        
        let taxableInThisBracket = 0;
        
        if (maxIncome === null) {
          // Highest bracket (no upper limit)
          taxableInThisBracket = chargeableIncome - minIncome;
          applicableBracket = `${bracket.tax_rate}% (Highest Bracket)`;
        } else {
          // Calculate taxable amount within this bracket range
          const upperLimit = Math.min(chargeableIncome, maxIncome);
          taxableInThisBracket = upperLimit - minIncome;
          applicableBracket = `${bracket.tax_rate}%`;
        }
        
        if (taxableInThisBracket > 0) {
          const taxFromThisBracket = taxableInThisBracket * rate;
          totalTax += taxFromThisBracket;
          
          console.log(`Bracket ${bracket.tax_rate}% (RM${minIncome.toLocaleString()} - ${maxIncome ? `RM${maxIncome.toLocaleString()}` : 'No Limit'}): RM${taxableInThisBracket.toLocaleString()} × ${bracket.tax_rate}% = RM${taxFromThisBracket.toFixed(2)}`);
        }
      }
      
      console.log(`Total Progressive Tax: RM${totalTax.toFixed(2)} at ${applicableBracket}`);
      return { annualTax: totalTax, taxBracketUsed: applicableBracket };
      
    } catch (error) {
      console.error('Error in progressive tax calculation:', error);
      // Fallback calculation
      const fallbackRate = chargeableIncome > 100000 ? 0.28 : chargeableIncome > 50000 ? 0.21 : 0.08;
      const fallbackTax = chargeableIncome * fallbackRate;
      return { annualTax: fallbackTax, taxBracketUsed: `${fallbackRate * 100}% (Fallback)` };
    }
  }
  
  /**
   * Calculate Zakat for Muslim employees
   */
  private static calculateZakat(employee: EmployeeForMTD, grossMonthlyIncome: number, currentMonth: number): { monthlyZakat: number; ytdZakat: number } {
    // Zakat calculation (simplified - typically 2.5% of annual income above nisab)
    // This should be enhanced based on actual Zakat rules
    const zakatRate = 0.025; // 2.5%
    const nisabThreshold = 4000; // Monthly nisab threshold (simplified)
    
    let monthlyZakat = 0;
    if (grossMonthlyIncome > nisabThreshold) {
      monthlyZakat = (grossMonthlyIncome - nisabThreshold) * zakatRate;
    }
    
    const ytdZakat = monthlyZakat * currentMonth + (employee.zakat_accumulated || 0);
    
    return { monthlyZakat, ytdZakat };
  }
  
  /**
   * Get employee tax profile for MTD calculation
   */
  static async getEmployeeTaxProfile(employeeId: string): Promise<EmployeeForMTD | null> {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('id', employeeId)
      .single();
    
    if (error) {
      console.error('Error fetching employee tax profile:', error);
      return null;
    }
    
    return data as EmployeeForMTD;
  }
  
  /**
   * Update employee MTD records
   */
  static async updateEmployeeMTDRecord(employeeId: string, mtdResult: ComprehensiveMTDResult, month: number, year: number): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('employees')
        .update({
          ytd_mtd: mtdResult.ytd_mtd_should_be,
          zakat_accumulated: mtdResult.zakat_ytd,
          mtd_accumulated: mtdResult.ytd_mtd_should_be,
          remaining_months: mtdResult.months_remaining,
          updated_at: new Date().toISOString()
        })
        .eq('id', employeeId);
      
      if (error) {
        console.error('Error updating employee MTD record:', error);
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error updating employee MTD record:', error);
      return false;
    }
  }
}
