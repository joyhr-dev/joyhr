
import { supabase } from '@/integrations/supabase/client';
import { MTDService } from './mtd-service';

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

export interface ComprehensiveMTDResult {
  // Basic MTD calculation from Python server
  normal_mtd: number;
  additional_mtd: number;
  total_mtd: number;
  
  // Income calculations from Python server
  gross_monthly_income: number;
  estimated_annual_income: number;
  chargeable_income: number;
  
  // Tax calculations from Python server
  annual_tax_liability: number;
  monthly_mtd_required: number;
  ytd_mtd_should_be: number;
  mtd_adjustment: number;
  effective_tax_rate: number;
  tax_bracket_used: string;
  
  // Employee category information
  employee_category_used: string;
  category_multiplier: number;
  
  // Relief breakdown from Python server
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
  
  // Zakat calculations from Python server
  zakat_monthly: number;
  zakat_ytd: number;
  
  // Python server response
  python_response: any;
  calculation_notes: string[];
}

export class EnhancedMTDService {
  /**
   * Calculate comprehensive MTD using Python server
   * This method extracts data from the app and sends it to Python for calculation
   */
  static async calculateComprehensiveMTD(employee: EmployeeForMTD, month: number = new Date().getMonth() + 1): Promise<ComprehensiveMTDResult> {
    console.log('🔍 Enhanced MTD Service - Preparing data for Python server calculation for employee:', employee.id);
    
    try {
      // Extract employee data for Python server
      const employeeData = MTDService.extractEmployeeDataForPython(employee);
      
      // Add additional context for comprehensive calculation
      const comprehensiveData = {
        ...employeeData,
        calculation_month: month,
        request_type: 'comprehensive'
      };
      
      // Send to Python server for calculation
      const pythonResult = await MTDService.calculateMTDViaPython(comprehensiveData);
      
      // Map Python response to our comprehensive result format
      const result: ComprehensiveMTDResult = {
        normal_mtd: pythonResult.monthly_mtd || 0,
        additional_mtd: pythonResult.additional_mtd || 0,
        total_mtd: pythonResult.total_mtd || pythonResult.monthly_mtd || 0,
        gross_monthly_income: pythonResult.gross_monthly_income || employee.basic_salary || 0,
        estimated_annual_income: pythonResult.estimated_annual_income || 0,
        chargeable_income: pythonResult.chargeable_income || 0,
        annual_tax_liability: pythonResult.annual_tax_liability || 0,
        monthly_mtd_required: pythonResult.monthly_mtd_required || pythonResult.monthly_mtd || 0,
        ytd_mtd_should_be: pythonResult.ytd_mtd_should_be || 0,
        mtd_adjustment: pythonResult.mtd_adjustment || 0,
        effective_tax_rate: pythonResult.effective_tax_rate || 0,
        tax_bracket_used: pythonResult.tax_bracket_used || 'Unknown',
        employee_category_used: employee.employee_category || 'RESIDENT',
        category_multiplier: 1.0, // Not used anymore, kept for compatibility
        total_reliefs: pythonResult.total_reliefs || 0,
        relief_breakdown: {
          individual_relief: pythonResult.relief_breakdown?.individual_relief || 0,
          spouse_relief: pythonResult.relief_breakdown?.spouse_relief || 0,
          child_relief: pythonResult.relief_breakdown?.child_relief || 0,
          disabled_self_relief: pythonResult.relief_breakdown?.disabled_self_relief || 0,
          disabled_spouse_relief: pythonResult.relief_breakdown?.disabled_spouse_relief || 0,
          epf_relief: pythonResult.relief_breakdown?.epf_relief || 0,
          life_insurance_relief: pythonResult.relief_breakdown?.life_insurance_relief || 0,
          total_applied: pythonResult.relief_breakdown?.total_applied || 0
        },
        zakat_monthly: pythonResult.zakat_monthly || 0,
        zakat_ytd: pythonResult.zakat_ytd || 0,
        python_response: pythonResult,
        calculation_notes: pythonResult.calculation_notes || [`Calculated via Python server for ${employee.id}`]
      };

      console.log('✅ Enhanced MTD calculation completed via Python server:', result);
      return result;

    } catch (error) {
      console.error('❌ Enhanced MTD calculation failed - Python server error:', error);
      throw new Error(`Python server calculation failed: ${error.message}`);
    }
  }

  /**
   * Extract multiple employees data for batch Python calculation
   */
  static extractMultipleEmployeesData(employees: EmployeeForMTD[]): any[] {
    return employees.map(employee => MTDService.extractEmployeeDataForPython(employee));
  }

  /**
   * Calculate MTD for multiple employees using Python server
   */
  static async calculateBatchMTD(employees: EmployeeForMTD[]): Promise<ComprehensiveMTDResult[]> {
    console.log('🔍 Enhanced MTD Service - Batch calculation for', employees.length, 'employees via Python server');
    
    const results: ComprehensiveMTDResult[] = [];
    
    for (const employee of employees) {
      try {
        const result = await this.calculateComprehensiveMTD(employee);
        results.push(result);
      } catch (error) {
        console.error(`❌ Failed to calculate MTD for employee ${employee.id}:`, error);
        // Continue with other employees even if one fails
      }
    }
    
    return results;
  }
}
