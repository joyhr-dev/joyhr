
import { supabase } from '@/integrations/supabase/client';

export interface TaxRateBracket {
  id: number;
  category: string;
  min_income: number;
  max_income: number | null;
  rate_percent: number;
  fixed_tax_before: number;
  tax_on_excess: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MTDCalculationInput {
  current_month_salary: number;
  ytd_salary: number;
  ytd_mtd: number;
  months_worked: number;
  total_months_in_year?: number;
}

export interface MTDCalculationResult {
  estimated_annual_salary: number;
  annual_tax: number;
  remaining_tax: number;
  months_remaining: number;
  monthly_mtd: number;
  bracket_used: TaxRateBracket | null;
  calculation_breakdown: {
    category: string;
    taxable_amount: number;
    tax_calculated: number;
    rate_percent: number;
  }[];
}

export class ConfigurableMTDService {
  /**
   * Calculate MTD using configurable LHDN 2025 tax brackets
   */
  static async calculateMTD(input: MTDCalculationInput): Promise<MTDCalculationResult> {
    console.log(`🔥 Configurable MTD Calculation Started:`);
    console.log(`   Current Month Salary: RM${input.current_month_salary}`);
    console.log(`   YTD Salary: RM${input.ytd_salary}`);
    console.log(`   YTD MTD: RM${input.ytd_mtd}`);
    console.log(`   Months Worked: ${input.months_worked}`);

    const totalMonthsInYear = input.total_months_in_year || 12;
    const monthsRemaining = Math.max(0, totalMonthsInYear - input.months_worked);

    // Step 1: Estimate annual salary
    const projectedRemainingMonthsSalary = monthsRemaining * input.current_month_salary;
    const estimatedAnnualSalary = input.ytd_salary + projectedRemainingMonthsSalary;

    console.log(`📊 Annual Salary Estimation:`);
    console.log(`   YTD Salary: RM${input.ytd_salary}`);
    console.log(`   Remaining Months: ${monthsRemaining}`);
    console.log(`   Projected Remaining Salary: RM${projectedRemainingMonthsSalary}`);
    console.log(`   Estimated Annual Salary: RM${estimatedAnnualSalary}`);

    // Step 2: Calculate annual tax using configurable progressive tax brackets
    const { annualTax, bracketUsed, calculationBreakdown } = await this.calculateProgressiveTaxWithBrackets(estimatedAnnualSalary);

    console.log(`💰 Tax Calculation:`);
    console.log(`   Annual Tax: RM${annualTax}`);

    // Step 3: Calculate remaining tax to be deducted
    const remainingTax = Math.max(0, annualTax - input.ytd_mtd);

    console.log(`🎯 Remaining Tax:`);
    console.log(`   Annual Tax: RM${annualTax}`);
    console.log(`   YTD MTD Deducted: RM${input.ytd_mtd}`);
    console.log(`   Remaining Tax: RM${remainingTax}`);

    // Step 4: Calculate monthly MTD
    const monthlyMTD = monthsRemaining > 0 ? remainingTax / monthsRemaining : 0;

    console.log(`📅 Monthly MTD:`);
    console.log(`   Months Remaining: ${monthsRemaining}`);
    console.log(`   Monthly MTD: RM${monthlyMTD}`);

    return {
      estimated_annual_salary: estimatedAnnualSalary,
      annual_tax: Math.round(annualTax * 100) / 100,
      remaining_tax: Math.round(remainingTax * 100) / 100,
      months_remaining: monthsRemaining,
      monthly_mtd: Math.round(monthlyMTD * 100) / 100,
      bracket_used: bracketUsed,
      calculation_breakdown: calculationBreakdown
    };
  }

  /**
   * Calculate progressive tax using configurable LHDN 2025 tax brackets
   */
  private static async calculateProgressiveTaxWithBrackets(annualIncome: number): Promise<{
    annualTax: number;
    bracketUsed: TaxRateBracket | null;
    calculationBreakdown: {
      category: string;
      taxable_amount: number;
      tax_calculated: number;
      rate_percent: number;
    }[];
  }> {
    const { data: brackets, error } = await supabase
      .from('tax_rate_brackets')
      .select('*')
      .eq('is_active', true)
      .order('min_income', { ascending: true });

    if (error) {
      console.error('Error fetching tax brackets:', error);
      throw error;
    }

    let totalTax = 0;
    let applicableBracket: TaxRateBracket | null = null;
    const calculationBreakdown: {
      category: string;
      taxable_amount: number;
      tax_calculated: number;
      rate_percent: number;
    }[] = [];

    console.log(`🧮 Progressive Tax Calculation for RM${annualIncome.toLocaleString()}:`);

    for (const bracket of brackets || []) {
      const minIncome = bracket.min_income;
      const maxIncome = bracket.max_income;
      const ratePercent = bracket.rate_percent;
      const fixedTaxBefore = bracket.fixed_tax_before;
      const taxOnExcess = bracket.tax_on_excess;

      // Check if income falls within this bracket
      if (annualIncome >= minIncome && (maxIncome === null || annualIncome <= maxIncome)) {
        applicableBracket = bracket;
        
        if (taxOnExcess) {
          // Calculate tax on excess over minimum income
          const taxableAmount = annualIncome - minIncome;
          const taxFromThisBracket = fixedTaxBefore + (taxableAmount * ratePercent / 100);
          totalTax = taxFromThisBracket;
          
          calculationBreakdown.push({
            category: bracket.category,
            taxable_amount: taxableAmount,
            tax_calculated: taxFromThisBracket,
            rate_percent: ratePercent
          });
          
          console.log(`   Bracket ${bracket.category} (${ratePercent}%): Fixed RM${fixedTaxBefore} + (RM${taxableAmount.toLocaleString()} × ${ratePercent}%) = RM${taxFromThisBracket.toFixed(2)}`);
        } else {
          // No tax for this bracket (e.g., Category A)
          totalTax = 0;
          calculationBreakdown.push({
            category: bracket.category,
            taxable_amount: annualIncome,
            tax_calculated: 0,
            rate_percent: ratePercent
          });
          console.log(`   Bracket ${bracket.category} (${ratePercent}%): No tax - RM${annualIncome.toLocaleString()} × ${ratePercent}% = RM0.00`);
        }
        break;
      }
    }

    console.log(`   Total Tax: RM${totalTax.toFixed(2)}`);
    return {
      annualTax: totalTax,
      bracketUsed: applicableBracket,
      calculationBreakdown
    };
  }

  /**
   * Get all active tax brackets for admin management
   */
  static async getAllTaxBrackets(): Promise<TaxRateBracket[]> {
    const { data, error } = await supabase
      .from('tax_rate_brackets')
      .select('*')
      .eq('is_active', true)
      .order('min_income', { ascending: true });

    if (error) {
      console.error('Error fetching tax brackets:', error);
      return [];
    }

    return data || [];
  }

  /**
   * Update a tax bracket (admin only)
   */
  static async updateTaxBracket(id: number, updates: Partial<TaxRateBracket>): Promise<boolean> {
    const { error } = await supabase
      .from('tax_rate_brackets')
      .update(updates)
      .eq('id', id);

    if (error) {
      console.error('Error updating tax bracket:', error);
      return false;
    }

    return true;
  }

  /**
   * Add a new tax bracket (admin only)
   */
  static async addTaxBracket(bracket: Omit<TaxRateBracket, 'id' | 'created_at' | 'updated_at'>): Promise<boolean> {
    const { error } = await supabase
      .from('tax_rate_brackets')
      .insert([bracket]);

    if (error) {
      console.error('Error adding tax bracket:', error);
      return false;
    }

    return true;
  }

  /**
   * Deactivate a tax bracket (admin only)
   */
  static async deactivateTaxBracket(id: number): Promise<boolean> {
    const { error } = await supabase
      .from('tax_rate_brackets')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      console.error('Error deactivating tax bracket:', error);
      return false;
    }

    return true;
  }
}
