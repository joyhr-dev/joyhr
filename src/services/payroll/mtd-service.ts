
import { supabase } from '@/integrations/supabase/client';

export interface TaxBracket2025 {
  id: number;
  rate_type: string;
  chargeable_income_min: number;
  chargeable_income_max: number | null;
  tax_rate: number;
  created_at: string;
}

// Legacy interface for backward compatibility
export interface TaxBracket {
  id: number;
  category: string;
  min_income: number;
  max_income: number | null;
  base_tax: number;
  rate: number;
  excess_over: number;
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
  bracket_used: TaxBracket2025 | null;
}

export class MTDService {
  /**
   * Calculate MTD based on LHDN 2025 tax brackets and employee salary data
   */
  static async calculateMTD(input: MTDCalculationInput): Promise<MTDCalculationResult> {
    console.log(`🔥 MTD Calculation Started (LHDN 2025):`);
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

    // Step 2: Calculate annual tax using progressive tax brackets
    const annualTax = await this.calculateProgressiveTax(estimatedAnnualSalary);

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

    // Get the bracket for reference
    const bracket = await this.findTaxBracket(estimatedAnnualSalary);

    return {
      estimated_annual_salary: estimatedAnnualSalary,
      annual_tax: Math.round(annualTax * 100) / 100,
      remaining_tax: Math.round(remainingTax * 100) / 100,
      months_remaining: monthsRemaining,
      monthly_mtd: Math.round(monthlyMTD * 100) / 100,
      bracket_used: bracket
    };
  }

  /**
   * Calculate progressive tax using LHDN 2025 annual brackets with correct logic
   */
  private static async calculateProgressiveTax(annualIncome: number): Promise<number> {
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
    let previousMaxIncome = 0;

    console.log(`🧮 Progressive Tax Calculation for RM${annualIncome.toLocaleString()}:`);

    for (const bracket of brackets || []) {
      const minIncome = bracket.chargeable_income_min;
      const maxIncome = bracket.chargeable_income_max;
      const rate = bracket.tax_rate / 100;

      // Skip brackets where income doesn't reach the minimum
      if (annualIncome <= minIncome) {
        break;
      }

      // Calculate the taxable amount in this bracket
      let taxableInThisBracket = 0;
      
      if (maxIncome === null) {
        // Highest bracket (no upper limit)
        taxableInThisBracket = annualIncome - minIncome;
      } else {
        // Calculate taxable amount within this bracket range
        const upperLimit = Math.min(annualIncome, maxIncome);
        taxableInThisBracket = upperLimit - minIncome;
      }

      // Only calculate tax if there's taxable income in this bracket
      if (taxableInThisBracket > 0) {
        const taxFromThisBracket = taxableInThisBracket * rate;
        totalTax += taxFromThisBracket;

        console.log(`   Bracket ${bracket.tax_rate}% (RM${minIncome.toLocaleString()} - ${maxIncome ? `RM${maxIncome.toLocaleString()}` : 'No Limit'}): RM${taxableInThisBracket.toLocaleString()} × ${bracket.tax_rate}% = RM${taxFromThisBracket.toFixed(2)}`);
      }

      previousMaxIncome = maxIncome || annualIncome;
    }

    console.log(`   Total Progressive Tax: RM${totalTax.toFixed(2)}`);
    return totalTax;
  }

  /**
   * Find the appropriate tax bracket for a given annual income
   */
  private static async findTaxBracket(annualIncome: number): Promise<TaxBracket2025 | null> {
    const { data: bracket, error } = await supabase
      .from('mtd_tax_brackets_2025')
      .select('*')
      .eq('rate_type', 'annual')
      .lte('chargeable_income_min', annualIncome)
      .or(`chargeable_income_max.gte.${annualIncome},chargeable_income_max.is.null`)
      .order('chargeable_income_min', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      console.error('Error fetching tax bracket:', error);
      return null;
    }

    return bracket;
  }

  /**
   * Get all tax brackets (for admin management)
   */
  static async getAllTaxBrackets(): Promise<TaxBracket2025[]> {
    const { data, error } = await supabase
      .from('mtd_tax_brackets_2025')
      .select('*')
      .eq('rate_type', 'annual')
      .order('chargeable_income_min', { ascending: true });

    if (error) {
      console.error('Error fetching tax brackets:', error);
      return [];
    }

    return data || [];
  }

  /**
   * Get monthly tax brackets for current month MTD calculation
   */
  static async getMonthlyTaxBrackets(): Promise<TaxBracket2025[]> {
    const { data, error } = await supabase
      .from('mtd_tax_brackets_2025')
      .select('*')
      .eq('rate_type', 'monthly')
      .order('chargeable_income_min', { ascending: true });

    if (error) {
      console.error('Error fetching monthly tax brackets:', error);
      return [];
    }

    return data || [];
  }

  /**
   * Legacy method - Save tax bracket (admin only)
   */
  static async saveTaxBracket(bracket: Omit<TaxBracket, 'id'> & { id?: number }): Promise<boolean> {
    // Note: This method is kept for backward compatibility but doesn't work with the new 2025 table structure
    console.warn('saveTaxBracket is deprecated. Use the new 2025 tax bracket management.');
    return false;
  }

  /**
   * Legacy method - Delete tax bracket (admin only)
   */
  static async deleteTaxBracket(id: number): Promise<boolean> {
    // Note: This method is kept for backward compatibility but doesn't work with the new 2025 table structure
    console.warn('deleteTaxBracket is deprecated. Use the new 2025 tax bracket management.');
    return false;
  }
}
