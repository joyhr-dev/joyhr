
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
   * @deprecated All MTD calculations are now handled by Python server
   */
  static async calculateMTD(input: MTDCalculationInput): Promise<MTDCalculationResult> {
    console.warn('⚠️ ConfigurableMTDService is deprecated. All MTD calculations are now handled by Python server.');
    throw new Error('Internal MTD calculation has been removed. Please use Python server.');
  }

  /**
   * Get all active tax brackets - kept for reference/admin purposes only
   * Tax calculations are now done by Python server
   */
  static async getAllTaxBrackets(): Promise<TaxRateBracket[]> {
    console.warn('⚠️ Tax brackets are now managed by Python server. This method is for reference only.');
    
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
   * Update a tax bracket (admin only) - for reference only
   */
  static async updateTaxBracket(id: number, updates: Partial<TaxRateBracket>): Promise<boolean> {
    console.warn('⚠️ Tax bracket updates should be done in Python server configuration.');
    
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
   * Add a new tax bracket (admin only) - for reference only
   */
  static async addTaxBracket(bracket: Omit<TaxRateBracket, 'id' | 'created_at' | 'updated_at'>): Promise<boolean> {
    console.warn('⚠️ Tax bracket additions should be done in Python server configuration.');
    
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
   * Deactivate a tax bracket (admin only) - for reference only
   */
  static async deactivateTaxBracket(id: number): Promise<boolean> {
    console.warn('⚠️ Tax bracket deactivation should be done in Python server configuration.');
    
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
