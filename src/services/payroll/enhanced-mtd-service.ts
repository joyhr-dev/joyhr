
import { supabase } from "@/integrations/supabase/client";

export interface EmployeeForMTD {
  id: string;
  employee_id?: string;
  full_name: string;
  basic_salary?: number;
  department?: string;
  job_title?: string;
  employment_type?: string;
  email?: string;
  date_of_birth?: string;
  nationality?: string;
  tax_category?: 'KA1' | 'KA2' | 'KA3';
  children_count?: number;
  is_disabled?: boolean;
  spouse_is_disabled?: boolean;
  resident_status?: 'resident' | 'non_resident';
  special_category?: 'REP' | 'KNOWLEDGE_WORKER' | null;
  employee_category?: 'RESIDENT' | 'NON_RESIDENT' | 'REP' | 'KNOWLEDGE_WORKER' | 'C_SUITE';
  company_id?: string;
  epf_rate?: number;
  
  // YTD tracking fields that will be fetched separately
  ytd_income?: number;
  ytd_salary?: number; // Add this for backward compatibility
  ytd_epf_employee?: number;
  ytd_epf_employer?: number;
  ytd_mtd?: number;
  ytd_zakat?: number;
  months_worked?: number;
  
  // Enhanced MTD fields - add all the missing ones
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
  zakat_amount?: number; // Keep for backward compatibility
  epf_monthly_contribution?: number; // Keep for backward compatibility
  zakat_accumulated?: number; // Keep for backward compatibility
  
  // New fields to match PayrollPayload
  monthly_allowance?: number;
  voluntary_epf?: number;
  ytd_levy?: number;
  current_month_levy?: number;
  children_u18?: number;
  children_studying_8k?: number;
  disabled_children?: number;
  disabled_children_studying?: number;
  ytd_additional_reliefs?: number;
  current_additional_reliefs?: number;
  current_additional_income?: number;
  current_bik?: number;
  ytd_socso?: number;
  current_month_socso?: number;
}

export interface YTDTrackingData {
  id: string;
  employee_id: string;
  year: number;
  ytd_income: number;
  ytd_epf_employee: number;
  ytd_epf_employer: number;
  ytd_mtd: number;
  ytd_zakat: number;
  months_worked: number;
  last_updated: string;
  created_at: string;
  company_id: string;
}

export interface ComprehensiveMTDResult {
  // Employee information
  employee_id: string;
  employee_name: string;
  employee_category_used: string;
  
  // Income calculations
  gross_monthly_income: number;
  estimated_annual_income: number;
  
  // Tax reliefs breakdown
  relief_breakdown: {
    individual_relief: number;
    spouse_relief: number;
    child_relief: number;
    epf_relief: number;
    disabled_self_relief: number;
    disabled_spouse_relief: number;
  };
  total_reliefs: number;
  
  // Tax calculations
  chargeable_income: number;
  annual_tax_liability: number;
  effective_tax_rate: number;
  tax_bracket_used: string;
  
  // MTD calculations
  monthly_mtd_required: number;
  ytd_mtd_should_be: number;
  mtd_adjustment: number;
  normal_mtd: number;
  additional_mtd: number;
  total_mtd: number;
  
  // Zakat calculations
  zakat_monthly: number;
  zakat_ytd: number;
  
  // Calculation notes
  calculation_notes: string[];
}

export class EnhancedMTDService {
  
  /**
   * Get or create YTD tracking record for an employee
   */
  static async getOrCreateYTDTracking(
    employeeId: string, 
    year: number, 
    companyId: string
  ): Promise<YTDTrackingData | null> {
    try {
      console.log('🔍 Getting YTD tracking for employee:', employeeId, 'year:', year);
      
      // First try to get existing record
      const { data: existingData, error: fetchError } = await supabase
        .from('employee_ytd_tracking')
        .select('*')
        .eq('employee_id', employeeId)
        .eq('year', year)
        .maybeSingle();

      if (fetchError) {
        console.error('Error fetching YTD tracking:', fetchError);
        throw fetchError;
      }

      if (existingData) {
        console.log('✅ Found existing YTD tracking record');
        return existingData as YTDTrackingData;
      }

      // Create new record using the database function
      console.log('📝 Creating new YTD tracking record');
      const { data: functionResult, error: functionError } = await supabase
        .rpc('get_or_create_ytd_tracking', {
          p_employee_id: employeeId,
          p_year: year,
          p_company_id: companyId
        });

      if (functionError) {
        console.error('Error creating YTD tracking:', functionError);
        throw functionError;
      }

      // Fetch the newly created record
      const { data: newData, error: newFetchError } = await supabase
        .from('employee_ytd_tracking')
        .select('*')
        .eq('id', functionResult)
        .single();

      if (newFetchError) {
        console.error('Error fetching new YTD tracking:', newFetchError);
        throw newFetchError;
      }

      console.log('✅ Created new YTD tracking record');
      return newData as YTDTrackingData;
    } catch (error) {
      console.error('Error in getOrCreateYTDTracking:', error);
      return null;
    }
  }

  /**
   * Update YTD tracking data
   */
  static async updateYTDTracking(
    trackingId: string,
    updates: Partial<Omit<YTDTrackingData, 'id' | 'employee_id' | 'year' | 'created_at' | 'company_id'>>
  ): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('employee_ytd_tracking')
        .update({
          ...updates,
          last_updated: new Date().toISOString()
        })
        .eq('id', trackingId);

      if (error) {
        console.error('Error updating YTD tracking:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in updateYTDTracking:', error);
      return false;
    }
  }

  /**
   * Get enhanced employee data with YTD tracking
   */
  static async getEmployeeWithYTDData(
    employeeId: string,
    year: number = new Date().getFullYear()
  ): Promise<EmployeeForMTD | null> {
    try {
      console.log('🔍 Fetching employee with YTD data for:', employeeId);

      // Fetch employee data
      const { data: employeeData, error: employeeError } = await supabase
        .from('employees')
        .select('*')
        .eq('id', employeeId)
        .single();

      if (employeeError) {
        console.error('Error fetching employee:', employeeError);
        throw employeeError;
      }

      // Get or create YTD tracking data
      const ytdData = await this.getOrCreateYTDTracking(
        employeeId, 
        year, 
        employeeData.company_id || ''
      );

      // Combine employee and YTD data
      const enhancedEmployee: EmployeeForMTD = {
        id: employeeData.id,
        employee_id: employeeData.employee_id,
        full_name: employeeData.full_name,
        basic_salary: employeeData.basic_salary,
        department: employeeData.department,
        job_title: employeeData.job_title,
        employment_type: employeeData.employment_type,
        email: employeeData.email,
        date_of_birth: employeeData.date_of_birth,
        nationality: employeeData.nationality,
        tax_category: employeeData.tax_category as 'KA1' | 'KA2' | 'KA3',
        children_count: employeeData.children_count,
        is_disabled: employeeData.is_disabled,
        spouse_is_disabled: employeeData.spouse_is_disabled,
        resident_status: employeeData.resident_status as 'resident' | 'non_resident',
        employee_category: employeeData.employee_category as 'RESIDENT' | 'NON_RESIDENT' | 'REP' | 'KNOWLEDGE_WORKER' | 'C_SUITE',
        company_id: employeeData.company_id,
        epf_rate: employeeData.epf_rate,
        
        // YTD data from tracking table
        ytd_income: ytdData?.ytd_income || 0,
        ytd_salary: ytdData?.ytd_income || 0, // Map ytd_income to ytd_salary for backward compatibility
        ytd_epf_employee: ytdData?.ytd_epf_employee || 0,
        ytd_epf_employer: ytdData?.ytd_epf_employer || 0,
        ytd_mtd: ytdData?.ytd_mtd || 0,
        ytd_zakat: ytdData?.ytd_zakat || 0,
        months_worked: ytdData?.months_worked || 0,
        
        // Enhanced MTD fields - map from employee data
        is_married: employeeData.is_married,
        spouse_is_working: employeeData.spouse_is_working,
        number_of_children: employeeData.number_of_children,
        remaining_months: employeeData.remaining_months,
        mtd_accumulated: employeeData.mtd_accumulated,
        epf_current_month: employeeData.epf_current_month,
        epf_accumulated_ytd: employeeData.epf_accumulated_ytd,
        zakat_current_month: employeeData.zakat_current_month,
        zakat_accumulated_ytd: employeeData.zakat_accumulated_ytd,
        mtd_accumulated_ytd: employeeData.mtd_accumulated_ytd,
        zakat_amount: employeeData.zakat_amount,
        epf_monthly_contribution: employeeData.epf_monthly_contribution,
        zakat_accumulated: employeeData.zakat_accumulated,
        
        // New fields for PayrollPayload compatibility - set defaults if not available
        monthly_allowance: employeeData.allowances || 0,
        voluntary_epf: 0, // Default to 0 if not available
        ytd_levy: 0, // Default to 0 if not available
        current_month_levy: 0, // Default to 0 if not available
        children_u18: employeeData.children_count || 0, // Map to children_count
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

      console.log('✅ Successfully fetched enhanced employee data');
      return enhancedEmployee;
    } catch (error) {
      console.error('Error in getEmployeeWithYTDData:', error);
      return null;
    }
  }

  /**
   * Prepare data for Python MTD calculation service - Updated for new PayrollPayload
   */
  static preparePythonCalculationData(
    employee: EmployeeForMTD,
    currentMonth: number = new Date().getMonth() + 1,
    additionalIncome: {
      bonusThisMonth?: number;
      allowancesThisMonth?: number;
      otherBenefits?: number;
    } = {}
  ) {
    // Convert employee category to Python-compatible format
    const mapEmployeeCategoryForPython = (category?: string): 'normal' | 'non_resident' | 'rep' | 'knowledge_worker' | 'c_suite' => {
      if (!category) return 'normal';
      
      const categoryLower = category.toLowerCase();
      
      if (categoryLower === 'resident') return 'normal';
      if (categoryLower === 'non_resident') return 'non_resident';
      if (categoryLower === 'rep') return 'rep';
      if (categoryLower === 'knowledge_worker') return 'knowledge_worker';
      if (categoryLower === 'c_suite') return 'c_suite';
      
      return 'normal';
    };

    const calculationData = {
      // Required fields from PayrollPayload
      basic_salary: employee.basic_salary || 0,
      monthly_allowance: employee.monthly_allowance || 0,
      employee_category: mapEmployeeCategoryForPython(employee.employee_category),
      months_remaining: employee.remaining_months || (12 - (employee.months_worked || 0)),
      ytd_income: employee.ytd_income || 0,
      ytd_epf: employee.ytd_epf_employee || 0,
      epf_monthly: employee.epf_monthly_contribution || 0,
      voluntary_epf: employee.voluntary_epf || 0,
      ytd_mtd: employee.ytd_mtd || 0,
      ytd_zakat: employee.ytd_zakat || 0,
      current_month_zakat: employee.zakat_current_month || 0,
      ytd_levy: employee.ytd_levy || 0,
      current_month_levy: employee.current_month_levy || 0,
      is_married: employee.is_married || false,
      spouse_is_working: employee.spouse_is_working || false,
      children_u18: employee.children_u18 || 0,
      children_studying_8k: employee.children_studying_8k || 0,
      disabled_children: employee.disabled_children || 0,
      disabled_children_studying: employee.disabled_children_studying || 0,
      ytd_additional_reliefs: employee.ytd_additional_reliefs || 0,
      current_additional_reliefs: employee.current_additional_reliefs || 0,
      current_additional_income: employee.current_additional_income || 0,
      current_bik: employee.current_bik || 0,
      ytd_socso: employee.ytd_socso || 0,
      current_month_socso: employee.current_month_socso || 0,
    };

    console.log('📊 Prepared calculation data for Python service (PayrollPayload):', calculationData);
    return calculationData;
  }

  /**
   * Call Python MTD calculation service
   */
  static async callPythonMTDService(calculationData: any): Promise<any> {
    try {
      console.log('🐍 Calling Python MTD calculation service...');
      console.log('📤 Sending data to Python server:', calculationData);
      
      const response = await fetch('http://127.0.0.1:8000/calculate_mtd', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(calculationData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Python service error response:', errorText);
        throw new Error(`Python service error: ${response.status} ${response.statusText}`);
      }

      const responseData = await response.json();
      console.log('✅ Raw Python response received:', responseData);
      console.log('🔍 Response type:', typeof responseData);
      console.log('🔍 Response keys:', Object.keys(responseData));
      
      // Check if response has a 'result' property
      if (responseData.result) {
        console.log('📦 Found result wrapper, extracting:', responseData.result);
        console.log('🔍 Result keys:', Object.keys(responseData.result));
        console.log('🔍 mtd_final in result:', responseData.result.mtd_final);
        return responseData.result;
      } else {
        console.log('📦 No result wrapper, using response directly');
        console.log('🔍 mtd_final in response:', responseData.mtd_final);
        console.log('🔍 breakdown in response:', responseData.breakdown);
        
        // Verify the structure matches your Python response
        if (responseData.mtd_final !== undefined) {
          console.log('✅ mtd_final found:', responseData.mtd_final);
        } else {
          console.warn('⚠️ mtd_final not found in response');
        }
        
        return responseData;
      }
    } catch (error) {
      console.error('❌ Error calling Python MTD service:', error);
      throw error;
    }
  }

  /**
   * Calculate comprehensive MTD using Python service and update YTD tracking
   */
  static async calculateComprehensiveMTD(
    employee: EmployeeForMTD,
    month: number = new Date().getMonth() + 1,
    additionalIncome: {
      bonusThisMonth?: number;
      allowancesThisMonth?: number;
      otherBenefits?: number;
    } = {}
  ): Promise<ComprehensiveMTDResult> {
    try {
      console.log('🚀 Starting comprehensive MTD calculation for employee:', employee.id);
      
      // Get enhanced employee data with YTD tracking
      const enhancedEmployee = await this.getEmployeeWithYTDData(employee.id);
      if (!enhancedEmployee) {
        throw new Error('Failed to fetch employee with YTD data');
      }
      
      // Prepare data for Python calculation using new PayrollPayload structure
      const calculationData = this.preparePythonCalculationData(
        enhancedEmployee, 
        month, 
        additionalIncome
      );
      
      // Call Python MTD calculation service
      const pythonResult = await this.callPythonMTDService(calculationData);
      
      console.log('🔍 Python result received for transformation:', pythonResult);
      console.log('🔍 Python result type:', typeof pythonResult);
      console.log('🔍 Python result keys:', Object.keys(pythonResult));
      console.log('🔍 mtd_final value:', pythonResult.mtd_final);
      console.log('🔍 breakdown value:', pythonResult.breakdown);
      
      // Update YTD tracking with new calculated values
      if (enhancedEmployee.ytd_income !== undefined) {
        const ytdData = await this.getOrCreateYTDTracking(
          enhancedEmployee.id,
          new Date().getFullYear(),
          enhancedEmployee.company_id || ''
        );
        
        if (ytdData && pythonResult.updated_ytd_data) {
          await this.updateYTDTracking(ytdData.id, {
            ytd_income: pythonResult.updated_ytd_data.ytd_income,
            ytd_epf_employee: pythonResult.updated_ytd_data.ytd_epf_employee,
            ytd_mtd: pythonResult.updated_ytd_data.ytd_mtd,
            ytd_zakat: pythonResult.updated_ytd_data.ytd_zakat,
            months_worked: pythonResult.updated_ytd_data.months_worked,
          });
        }
      }
      
      // Transform Python result to our interface
      const result: ComprehensiveMTDResult = {
        employee_id: enhancedEmployee.id,
        employee_name: enhancedEmployee.full_name,
        employee_category_used: enhancedEmployee.employee_category || 'RESIDENT',
        
        gross_monthly_income: (pythonResult.p_reg || 0) / 12,
        estimated_annual_income: pythonResult.p_reg || 0,
        
        relief_breakdown: {
          individual_relief: pythonResult.breakdown?.individual_relief || 0,
          spouse_relief: pythonResult.breakdown?.spouse_relief || 0,
          child_relief: pythonResult.breakdown?.children_relief || 0,
          epf_relief: pythonResult.breakdown?.epf_relief || 0,
          disabled_self_relief: pythonResult.breakdown?.disabled_self_relief || 0,
          disabled_spouse_relief: pythonResult.breakdown?.disabled_spouse_relief || 0,
        },
        total_reliefs: pythonResult.breakdown?.total_reliefs || 0,
        
        chargeable_income: pythonResult.breakdown?.chargeable_income || 0,
        annual_tax_liability: pythonResult.pcb_B || 0,
        effective_tax_rate: pythonResult.effective_tax_rate || 0,
        tax_bracket_used: pythonResult.tax_bracket_used || 'N/A',
        
        monthly_mtd_required: pythonResult.mtd_final || 0,
        ytd_mtd_should_be: pythonResult.ytd_mtd_should_be || 0,
        mtd_adjustment: pythonResult.mtd_adjustment || 0,
        normal_mtd: pythonResult.pcb_A || 0,
        additional_mtd: pythonResult.pcb_C || 0,
        total_mtd: pythonResult.mtd_final || 0,
        
        zakat_monthly: pythonResult.zakat_monthly || 0,
        zakat_ytd: pythonResult.zakat_ytd || 0,
        
        calculation_notes: pythonResult.calculation_notes || [`Used ${enhancedEmployee.employee_category || 'RESIDENT'} tax calculation`, `Applied ${pythonResult.tax_bracket_used || 'N/A'} tax structure`],
      };
      
      console.log('🔍 Final transformed result:');
      console.log('🔍 total_mtd:', result.total_mtd);
      console.log('🔍 monthly_mtd_required:', result.monthly_mtd_required);
      console.log('🔍 normal_mtd:', result.normal_mtd);
      console.log('🔍 additional_mtd:', result.additional_mtd);
      
      console.log('✅ Comprehensive MTD calculation completed:', result);
      return result;
      
    } catch (error) {
      console.error('❌ Error in comprehensive MTD calculation:', error);
      
      // Return fallback result in case of error
      return {
        employee_id: employee.id,
        employee_name: employee.full_name,
        employee_category_used: employee.employee_category || 'RESIDENT',
        gross_monthly_income: 0,
        estimated_annual_income: 0,
        relief_breakdown: {
          individual_relief: 0,
          spouse_relief: 0,
          child_relief: 0,
          epf_relief: 0,
          disabled_self_relief: 0,
          disabled_spouse_relief: 0,
        },
        total_reliefs: 0,
        chargeable_income: 0,
        annual_tax_liability: 0,
        effective_tax_rate: 0,
        tax_bracket_used: 'Error',
        monthly_mtd_required: 0,
        ytd_mtd_should_be: 0,
        mtd_adjustment: 0,
        normal_mtd: 0,
        additional_mtd: 0,
        total_mtd: 0,
        zakat_monthly: 0,
        zakat_ytd: 0,
        calculation_notes: [`Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`],
      };
    }
  }
}
