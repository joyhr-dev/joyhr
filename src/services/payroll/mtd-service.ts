
import { supabase } from '@/integrations/supabase/client';
import { ConfigurableMTDService } from './configurable-mtd-service';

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
   * Calculate MTD using the new configurable tax brackets system
   */
  static async calculateMTD(input: MTDCalculationInput): Promise<MTDCalculationResult> {
    console.log(`🔥 MTD Calculation Started (Using Configurable Tax Brackets):`);
    
    // Use the new configurable service
    const configurableResult = await ConfigurableMTDService.calculateMTD(input);
    
    // Convert back to legacy format for backward compatibility
    const legacyBracket: TaxBracket2025 | null = configurableResult.bracket_used ? {
      id: configurableResult.bracket_used.id,
      rate_type: 'annual',
      chargeable_income_min: configurableResult.bracket_used.min_income,
      chargeable_income_max: configurableResult.bracket_used.max_income,
      tax_rate: configurableResult.bracket_used.rate_percent,
      created_at: configurableResult.bracket_used.created_at
    } : null;

    return {
      estimated_annual_salary: configurableResult.estimated_annual_salary,
      annual_tax: configurableResult.annual_tax,
      remaining_tax: configurableResult.remaining_tax,
      months_remaining: configurableResult.months_remaining,
      monthly_mtd: configurableResult.monthly_mtd,
      bracket_used: legacyBracket
    };
  }

  /**
   * Calculate progressive tax using LHDN 2025 annual brackets with correct logic
   * @deprecated Use ConfigurableMTDService.calculateProgressiveTaxWithBrackets instead
   */
  private static async calculateProgressiveTax(annualIncome: number): Promise<number> {
    console.warn('calculateProgressiveTax is deprecated. Use ConfigurableMTDService instead.');
    
    const result = await ConfigurableMTDService.calculateMTD({
      current_month_salary: annualIncome / 12,
      ytd_salary: annualIncome,
      ytd_mtd: 0,
      months_worked: 12
    });
    
    return result.annual_tax;
  }

  /**
   * Find the appropriate tax bracket for a given annual income
   * @deprecated Use ConfigurableMTDService.getAllTaxBrackets instead
   */
  private static async findTaxBracket(annualIncome: number): Promise<TaxBracket2025 | null> {
    console.warn('findTaxBracket is deprecated. Use ConfigurableMTDService instead.');
    
    const brackets = await ConfigurableMTDService.getAllTaxBrackets();
    
    for (const bracket of brackets) {
      if (annualIncome >= bracket.min_income && 
          (bracket.max_income === null || annualIncome <= bracket.max_income)) {
        return {
          id: bracket.id,
          rate_type: 'annual',
          chargeable_income_min: bracket.min_income,
          chargeable_income_max: bracket.max_income,
          tax_rate: bracket.rate_percent,
          created_at: bracket.created_at
        };
      }
    }
    
    return null;
  }

  /**
   * Get all tax brackets (for admin management)
   */
  static async getAllTaxBrackets(): Promise<TaxBracket2025[]> {
    const brackets = await ConfigurableMTDService.getAllTaxBrackets();
    
    return brackets.map(bracket => ({
      id: bracket.id,
      rate_type: 'annual',
      chargeable_income_min: bracket.min_income,
      chargeable_income_max: bracket.max_income,
      tax_rate: bracket.rate_percent,
      created_at: bracket.created_at
    }));
  }

  /**
   * Get monthly tax brackets for current month MTD calculation
   * @deprecated Monthly brackets are now calculated dynamically
   */
  static async getMonthlyTaxBrackets(): Promise<TaxBracket2025[]> {
    console.warn('getMonthlyTaxBrackets is deprecated. Monthly calculations are now done dynamically.');
    return this.getAllTaxBrackets();
  }

  /**
   * Legacy method - Save tax bracket (admin only)
   */
  static async saveTaxBracket(bracket: Omit<TaxBracket, 'id'> & { id?: number }): Promise<boolean> {
    console.warn('saveTaxBracket is deprecated. Use ConfigurableMTDService.updateTaxBracket or addTaxBracket instead.');
    return false;
  }

  /**
   * Legacy method - Delete tax bracket (admin only)
   */
  static async deleteTaxBracket(id: number): Promise<boolean> {
    console.warn('deleteTaxBracket is deprecated. Use ConfigurableMTDService.deactivateTaxBracket instead.');
    return ConfigurableMTDService.deactivateTaxBracket(id);
  }
}
