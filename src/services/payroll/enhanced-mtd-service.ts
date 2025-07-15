import { supabase } from '@/integrations/supabase/client';
import type { MTDEmployee, MTDCalculationResult, MTDCalculationInput, EMPLOYEE_CATEGORY_MULTIPLIERS, EmployeeCategory } from '@/types/mtd';

export interface EmployeeForMTD {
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
  epf_monthly_contribution?: number;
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

export interface ComprehensiveMTDResult {
  // Basic MTD calculation
  normal_mtd: number;
  additional_mtd: number;
  total_mtd: number;
  
  // Income calculations
  gross_monthly_income: number;
  estimated_annual_income: number;
  chargeable_income: number;
  
  // Tax calculations
  annual_tax_liability: number;
  monthly_mtd_required: number;
  ytd_mtd_should_be: number;
  mtd_adjustment: number;
  effective_tax_rate: number;
  tax_bracket_used: string;
  
  // Employee category information
  employee_category_used: string;
  category_multiplier: number;
  
  // Relief breakdown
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
  
  // Zakat calculations
  zakat_monthly: number;
  zakat_ytd: number;
  
  // Calculation notes
  calculation_notes: string[];
}

export class EnhancedMTDService {
  private static readonly RELIEF_AMOUNTS = {
    individual: 9000,
    spouse: 4000,
    child: 2000,
    disabled_self: 7000,
    disabled_spouse: 6000,
    epf_cap: 7000,
    life_insurance: 3000
  };

  private static readonly CATEGORY_MULTIPLIERS = {
    'RESIDENT': 1.0,
    'NON_RESIDENT': 1.3,
    'REP': 0.15,
    'KNOWLEDGE_WORKER': 0.10,
    'C_SUITE': 1.2
  } as const;

  static async calculateComprehensiveMTD(input: MTDCalculationInput): Promise<ComprehensiveMTDResult> {
    console.log('🔍 Enhanced MTD Service - Starting comprehensive calculation for employee:', input.employee.id);
    
    try {
      // Fetch tax brackets from database
      const { data: taxBrackets, error: bracketsError } = await supabase
        .from('tax_rate_brackets')
        .select('*')
        .eq('is_active', true)
        .order('min_income');

      if (bracketsError) {
        console.error('Error fetching tax brackets:', bracketsError);
        throw new Error('Failed to fetch tax brackets');
      }

      // Determine employee category
      const employeeCategory = this.determineEmployeeCategory(input.employee);
      const categoryMultiplier = this.CATEGORY_MULTIPLIERS[employeeCategory];

      // Calculate gross monthly income
      const grossMonthlyIncome = this.calculateGrossMonthlyIncome(input);
      
      // Calculate estimated annual income
      const estimatedAnnualIncome = this.calculateEstimatedAnnualIncome(input, grossMonthlyIncome);
      
      // Calculate tax reliefs
      const reliefBreakdown = this.calculateTaxReliefs(input.employee);
      const totalReliefs = reliefBreakdown.total_applied;
      
      // Calculate chargeable income
      const chargeableIncome = Math.max(0, estimatedAnnualIncome - totalReliefs);
      
      // Calculate annual tax liability using progressive tax brackets
      const { annualTaxLiability, taxBracketUsed } = this.calculateProgressiveTax(chargeableIncome, taxBrackets);
      
      // Apply category multiplier to tax liability
      const adjustedTaxLiability = annualTaxLiability * categoryMultiplier;
      
      // Calculate effective tax rate
      const effectiveTaxRate = estimatedAnnualIncome > 0 ? (adjustedTaxLiability / estimatedAnnualIncome) * 100 : 0;
      
      // Calculate monthly MTD requirement
      const monthlyMTDRequired = adjustedTaxLiability / 12;
      
      // Calculate YTD MTD should be
      const ytdMTDShouldBe = monthlyMTDRequired * input.month;
      
      // Calculate MTD adjustment
      const mtdAdjustment = ytdMTDShouldBe - (input.employee.ytd_mtd || 0);
      
      // Determine normal and additional MTD
      const normalMTD = monthlyMTDRequired;
      const additionalMTD = Math.max(0, mtdAdjustment - normalMTD);
      const totalMTD = normalMTD + additionalMTD;
      
      // Calculate zakat
      const { monthlyZakat, ytdZakat } = this.calculateZakat(input.employee, grossMonthlyIncome);
      
      // Generate calculation notes
      const calculationNotes = this.generateCalculationNotes(input, reliefBreakdown, taxBracketUsed, employeeCategory, categoryMultiplier);

      const result: ComprehensiveMTDResult = {
        normal_mtd: normalMTD,
        additional_mtd: additionalMTD,
        total_mtd: totalMTD,
        gross_monthly_income: grossMonthlyIncome,
        estimated_annual_income: estimatedAnnualIncome,
        chargeable_income: chargeableIncome,
        annual_tax_liability: adjustedTaxLiability,
        monthly_mtd_required: monthlyMTDRequired,
        ytd_mtd_should_be: ytdMTDShouldBe,
        mtd_adjustment: mtdAdjustment,
        effective_tax_rate: effectiveTaxRate,
        tax_bracket_used: taxBracketUsed,
        employee_category_used: employeeCategory,
        category_multiplier: categoryMultiplier,
        total_reliefs: totalReliefs,
        relief_breakdown: reliefBreakdown,
        zakat_monthly: monthlyZakat,
        zakat_ytd: ytdZakat,
        calculation_notes: calculationNotes
      };

      console.log('✅ Enhanced MTD calculation completed:', result);
      return result;

    } catch (error) {
      console.error('❌ Enhanced MTD calculation failed:', error);
      throw error;
    }
  }

  private static determineEmployeeCategory(employee: EmployeeForMTD): EmployeeCategory {
    // Use the new employee_category field if available, otherwise fall back to logic
    if (employee.employee_category) {
      return employee.employee_category;
    }

    // Legacy fallback logic
    if (employee.special_category === 'REP') {
      return 'REP';
    }
    if (employee.special_category === 'KNOWLEDGE_WORKER') {
      return 'KNOWLEDGE_WORKER';
    }
    if (employee.resident_status === 'non_resident') {
      return 'NON_RESIDENT';
    }
    
    return 'RESIDENT';
  }

  private static calculateGrossMonthlyIncome(input: MTDCalculationInput): number {
    return (input.current_gross_salary || 0) + 
           (input.bonus_this_month || 0) + 
           (input.allowances_this_month || 0) + 
           (input.other_benefits || 0);
  }

  private static calculateEstimatedAnnualIncome(input: MTDCalculationInput, grossMonthly: number): number {
    const monthsWorked = input.employee.months_worked || input.month;
    const remainingMonths = 12 - monthsWorked;
    const ytdIncome = input.employee.ytd_salary || 0;
    
    return ytdIncome + (grossMonthly * remainingMonths);
  }

  private static calculateTaxReliefs(employee: EmployeeForMTD): ComprehensiveMTDResult['relief_breakdown'] {
    let individualRelief = this.RELIEF_AMOUNTS.individual;
    let spouseRelief = 0;
    let childRelief = 0;
    let disabledSelfRelief = 0;
    let disabledSpouseRelief = 0;
    let epfRelief = Math.min(employee.epf_accumulated_ytd || 0, this.RELIEF_AMOUNTS.epf_cap);
    let lifeInsuranceRelief = 0; // Would need additional data

    // Spouse relief
    if (employee.is_married && !employee.spouse_is_working) {
      spouseRelief = this.RELIEF_AMOUNTS.spouse;
    }

    // Child relief - use number_of_children if available, otherwise fall back to children_count
    const childrenCount = employee.number_of_children || employee.children_count || 0;
    childRelief = childrenCount * this.RELIEF_AMOUNTS.child;

    // Disabled reliefs
    if (employee.is_disabled) {
      disabledSelfRelief = this.RELIEF_AMOUNTS.disabled_self;
    }
    if (employee.spouse_is_disabled) {
      disabledSpouseRelief = this.RELIEF_AMOUNTS.disabled_spouse;
    }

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

  private static calculateProgressiveTax(chargeableIncome: number, taxBrackets: any[]): { annualTaxLiability: number, taxBracketUsed: string } {
    let taxLiability = 0;
    let remainingIncome = chargeableIncome;
    let bracketUsed = 'A';

    for (const bracket of taxBrackets) {
      if (remainingIncome <= 0) break;

      const minIncome = bracket.min_income;
      const maxIncome = bracket.max_income;
      const rate = bracket.rate_percent / 100;
      const fixedTax = bracket.fixed_tax_before || 0;

      if (chargeableIncome > minIncome) {
        bracketUsed = bracket.category;
        
        if (maxIncome === null) {
          // Highest bracket
          taxLiability = fixedTax + (remainingIncome * rate);
          break;
        } else {
          const taxableInThisBracket = Math.min(remainingIncome, maxIncome - minIncome + 1);
          taxLiability = fixedTax + (taxableInThisBracket * rate);
          remainingIncome -= taxableInThisBracket;
        }
      }
    }

    return { annualTaxLiability: Math.max(0, taxLiability), taxBracketUsed: bracketUsed };
  }

  private static calculateZakat(employee: EmployeeForMTD, grossMonthly: number): { monthlyZakat: number, ytdZakat: number } {
    const monthlyZakat = employee.zakat_current_month || 0;
    const ytdZakat = employee.zakat_accumulated_ytd || 0;
    
    return { monthlyZakat, ytdZakat };
  }

  private static generateCalculationNotes(
    input: MTDCalculationInput, 
    reliefs: any, 
    bracket: string,
    employeeCategory: EmployeeCategory,
    categoryMultiplier: number
  ): string[] {
    const notes: string[] = [];
    
    notes.push(`Tax calculation performed using LHDN 2025 progressive tax structure`);
    notes.push(`Applied tax bracket: ${bracket}`);
    notes.push(`Employee category: ${employeeCategory} (multiplier: ${categoryMultiplier})`);
    notes.push(`Total tax reliefs applied: RM${reliefs.total_applied.toFixed(2)}`);
    
    if (input.employee.is_married) {
      notes.push(`Married status considered for tax calculation`);
    }
    
    if (input.employee.number_of_children || input.employee.children_count) {
      const childCount = input.employee.number_of_children || input.employee.children_count;
      notes.push(`Child relief applied for ${childCount} children`);
    }
    
    if (input.employee.is_disabled) {
      notes.push(`Disabled self relief of RM${EnhancedMTDService.RELIEF_AMOUNTS.disabled_self} applied`);
    }
    
    if (input.employee.spouse_is_disabled) {
      notes.push(`Disabled spouse relief of RM${EnhancedMTDService.RELIEF_AMOUNTS.disabled_spouse} applied`);
    }

    if (categoryMultiplier !== 1.0) {
      notes.push(`Category multiplier of ${categoryMultiplier} applied to tax liability`);
    }

    return notes;
  }
}
