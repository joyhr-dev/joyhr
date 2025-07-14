import { supabase } from '@/integrations/supabase/client';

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
  bracket_used: TaxBracket | null;
}

export class MTDService {
  /**
   * Calculate MTD based on LHDN tax brackets and employee salary data
   */
  static async calculateMTD(input: MTDCalculationInput): Promise<MTDCalculationResult> {
    console.log(`🔥 MTD Calculation Started:`);
    console.log(`   Current Month Salary: RM${input.current_month_salary}`);
    console.log(`   YTD Salary: RM${input.ytd_salary}`);
    console.log(`   YTD MTD: RM${input.ytd_mtd}`);
    console.log(`   Months Worked: ${input.months_worked}`);

    const totalMonthsInYear = input.total_months_in_year || 12;
    const monthsRemaining = totalMonthsInYear - input.months_worked + 1; // +1 includes current month

    // Step 1: Estimate annual salary
    const remainingMonths = totalMonthsInYear - input.months_worked;
    const projectedRemainingMonthsSalary = remainingMonths * input.current_month_salary;
    const estimatedAnnualSalary = input.ytd_salary + projectedRemainingMonthsSalary;

    console.log(`📊 Annual Salary Estimation:`);
    console.log(`   YTD Salary: RM${input.ytd_salary}`);
    console.log(`   Remaining Months: ${remainingMonths}`);
    console.log(`   Projected Remaining Salary: RM${projectedRemainingMonthsSalary}`);
    console.log(`   Estimated Annual Salary: RM${estimatedAnnualSalary}`);

    // Step 2: Find appropriate tax bracket
    const bracket = await this.findTaxBracket(estimatedAnnualSalary);
    
    if (!bracket) {
      console.log(`❌ No tax bracket found for annual salary RM${estimatedAnnualSalary}`);
      return {
        estimated_annual_salary: estimatedAnnualSalary,
        annual_tax: 0,
        remaining_tax: 0,
        months_remaining: monthsRemaining,
        monthly_mtd: 0,
        bracket_used: null
      };
    }

    console.log(`📋 Tax Bracket Found:`);
    console.log(`   Category: ${bracket.category}`);
    console.log(`   Range: RM${bracket.min_income} - ${bracket.max_income || 'No Limit'}`);
    console.log(`   Base Tax: RM${bracket.base_tax}`);
    console.log(`   Rate: ${bracket.rate}%`);
    console.log(`   Excess Over: RM${bracket.excess_over}`);

    // Step 3: Calculate annual tax using LHDN formula
    const taxableIncome = Math.max(0, estimatedAnnualSalary - bracket.excess_over);
    const annualTax = bracket.base_tax + (taxableIncome * (bracket.rate / 100));

    console.log(`💰 Tax Calculation:`);
    console.log(`   Taxable Income: RM${taxableIncome}`);
    console.log(`   Annual Tax: RM${annualTax}`);

    // Step 4: Calculate remaining tax to be deducted
    const remainingTax = Math.max(0, annualTax - input.ytd_mtd);

    console.log(`🎯 Remaining Tax:`);
    console.log(`   Annual Tax: RM${annualTax}`);
    console.log(`   YTD MTD Deducted: RM${input.ytd_mtd}`);
    console.log(`   Remaining Tax: RM${remainingTax}`);

    // Step 5: Calculate monthly MTD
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
      bracket_used: bracket
    };
  }

  /**
   * Find the appropriate tax bracket for a given annual income
   */
  private static async findTaxBracket(annualIncome: number): Promise<TaxBracket | null> {
    const { data, error } = await supabase
      .from('tax_brackets')
      .select('*')
      .lte('min_income', annualIncome)
      .or(`max_income.gte.${annualIncome},max_income.is.null`)
      .order('min_income', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      console.error('Error fetching tax bracket:', error);
      return null;
    }

    return data;
  }

  /**
   * Get all tax brackets (for admin management)
   */
  static async getAllTaxBrackets(): Promise<TaxBracket[]> {
    const { data, error } = await supabase
      .from('tax_brackets')
      .select('*')
      .order('min_income', { ascending: true });

    if (error) {
      console.error('Error fetching tax brackets:', error);
      return [];
    }

    return data || [];
  }

  /**
   * Create or update tax bracket (admin only)
   */
  static async saveTaxBracket(bracket: Omit<TaxBracket, 'id'> & { id?: number }): Promise<boolean> {
    if (bracket.id) {
      const { error } = await supabase
        .from('tax_brackets')
        .update(bracket)
        .eq('id', bracket.id);
      
      return !error;
    } else {
      const { error } = await supabase
        .from('tax_brackets')
        .insert(bracket);
      
      return !error;
    }
  }

  /**
   * Delete tax bracket (admin only)
   */
  static async deleteTaxBracket(id: number): Promise<boolean> {
    const { error } = await supabase
      .from('tax_brackets')
      .delete()
      .eq('id', id);
    
    return !error;
  }
}