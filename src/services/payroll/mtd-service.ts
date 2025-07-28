
import { supabase } from '@/integrations/supabase/client';

export interface TaxBracket2025 {
  id: number;
  rate_type: 'annual' | 'monthly';
  chargeable_income_min: number;
  chargeable_income_max: number | null;
  tax_rate: number;
  created_at: string;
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
  bracket_used: any | null;
}

export class MTDService {
  /**
   * Extract employee data for Python MTD calculation - Updated for PayrollPayload structure
   * This method prepares employee data to be sent to Python server
   */
  static extractEmployeeDataForPython(employee: any): any {
    const currentMonth = new Date().getMonth() + 1;
    
    return {
      // PayrollPayload structure
      basic_salary: employee.basic_salary || 0,
      monthly_allowance: employee.allowances || 0,
      months_remaining: employee.remaining_months || Math.max(0, 12 - currentMonth),
      ytd_income: employee.ytd_salary || 0,
      ytd_epf: employee.epf_accumulated_ytd || 0,
      epf_monthly: employee.epf_monthly_contribution || 0,
      voluntary_epf: 0, // Default to 0 if not available
      ytd_mtd: employee.ytd_mtd || 0,
      ytd_zakat: employee.zakat_accumulated_ytd || 0,
      current_month_zakat: employee.zakat_current_month || 0,
      ytd_levy: 0, // Default to 0 if not available
      current_month_levy: 0, // Default to 0 if not available
      is_married: employee.is_married || false,
      spouse_is_working: employee.spouse_is_working || false,
      children_u18: employee.number_of_children || employee.children_count || 0,
      children_studying_8k: 0, // Default to 0 if not available
      disabled_children: 0, // Default to 0 if not available
      disabled_children_studying: 0, // Default to 0 if not available
      ytd_additional_reliefs: 0, // Default to 0 if not available
      current_additional_reliefs: 0, // Default to 0 if not available
      current_additional_income: 0, // Default to 0 if not available
      current_bik: 0, // Default to 0 if not available
      ytd_socso: 0, // Default to 0 if not available
      current_month_socso: 0, // Default to 0 if not available
    };
  }

  /**
   * Send MTD calculation request to Python server
   */
  static async calculateMTDViaPython(employeeData: any): Promise<any> {
    try {
      console.log('📤 Sending MTD calculation request to Python server (PayrollPayload):', employeeData);
      
      const response = await fetch("http://127.0.0.1:8000/calculate_mtd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(employeeData)
      });

      if (!response.ok) {
        throw new Error(`Python server error: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('📥 Received MTD result from Python server:', result);
      
      return result;
    } catch (error) {
      console.error('❌ Error communicating with Python server:', error);
      throw error;
    }
  }

  /**
   * Test Python server connection
   */
  static async testPythonServerConnection(): Promise<boolean> {
    try {
      const response = await fetch("http://127.0.0.1:8000/health", {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      });
      
      return response.ok;
    } catch (error) {
      console.error('❌ Python server connection failed:', error);
      return false;
    }
  }

  /**
   * Get all tax brackets from database (for reference only)
   * Actual tax calculations are now handled by Python server
   */
  static async getAllTaxBrackets(): Promise<TaxBracket2025[]> {
    try {
      const { data, error } = await supabase
        .from('mtd_tax_brackets_2025')
        .select('*')
        .order('chargeable_income_min', { ascending: true });

      if (error) {
        console.error('Error fetching tax brackets:', error);
        return [];
      }

      // Type cast the rate_type to match our interface
      return (data || []).map(bracket => ({
        ...bracket,
        rate_type: (bracket.rate_type as 'annual' | 'monthly') || 'annual'
      }));
    } catch (error) {
      console.error('Error loading tax brackets:', error);
      return [];
    }
  }

  /**
   * Get monthly tax brackets (same as annual for display purposes)
   */
  static async getMonthlyTaxBrackets(): Promise<TaxBracket2025[]> {
    return this.getAllTaxBrackets();
  }

  /**
   * @deprecated All MTD calculations are now handled by Python server
   */
  static async calculateMTD(input: MTDCalculationInput): Promise<MTDCalculationResult> {
    console.warn('⚠️ Internal MTD calculation is deprecated. Use Python server instead.');
    throw new Error('Internal MTD calculation has been removed. Please use Python server.');
  }
}
