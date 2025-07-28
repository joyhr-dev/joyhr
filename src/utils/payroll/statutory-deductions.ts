import { Employee } from '@/types/payroll';
import { EPFCalculationService } from '@/services/epfCalculationService';
import { SOCSOService } from '@/services/payroll/socso-service';
import { EISService } from '@/services/payroll/eis-service';
import { EnhancedMTDService, type EmployeeForMTD } from '@/services/payroll/enhanced-mtd-service';

export interface StatutoryDeductions {
  epf: number;
  epf_employee?: number;
  epf_employer?: number;
  socso: number;
  socso_employee?: number;
  socso_employer?: number;
  eis: number;
  eis_employee?: number;
  eis_employer?: number;
  hrdc: number;
  mtd: number;
  // Store Python calculation details
  python_response?: any;
}

export interface StatutoryCalculationInput {
  grossPay: number;
  basicSalary: number;
  employee: Employee;
  useEnhancedEpfForBonus?: boolean;
  bonusAmount?: number;
}

/**
 * Convert Employee to EmployeeForMTD format with proper Python-compatible employee_category mapping
 */
function convertToEmployeeForMTD(employee: Employee): EmployeeForMTD {
  // Map frontend categories to Python-compatible categories
  const mapEmployeeCategory = (category?: string): 'normal' | 'non_resident' | 'rep' | 'knowledge_worker' | 'c_suite' => {
    if (!category) return 'normal';
    
    // Handle legacy categories by mapping them to new Python categories
    const categoryLower = category.toLowerCase();
    
    if (categoryLower.includes('resident') && !categoryLower.includes('non')) {
      return 'normal'; // RESIDENT -> normal
    }
    if (categoryLower.includes('non_resident') || categoryLower.includes('non-resident')) {
      return 'non_resident'; // NON_RESIDENT -> non_resident
    }
    if (categoryLower.includes('rep')) {
      return 'rep'; // REP -> rep
    }
    if (categoryLower.includes('knowledge')) {
      return 'knowledge_worker'; // KNOWLEDGE_WORKER -> knowledge_worker
    }
    if (categoryLower.includes('c_suite') || categoryLower.includes('c-suite')) {
      return 'c_suite'; // C_SUITE -> c_suite
    }
    
    // If it's already in the new format, return as-is
    if (['normal', 'non_resident', 'rep', 'knowledge_worker', 'c_suite'].includes(categoryLower)) {
      return categoryLower as 'normal' | 'non_resident' | 'rep' | 'knowledge_worker' | 'c_suite';
    }
    
    // Default fallback
    return 'normal';
  };

  return {
    id: employee.id,
    basic_salary: employee.basic_salary || 0,
    tax_category: (employee.tax_category as 'KA1' | 'KA2' | 'KA3') || 'KA1',
    children_count: employee.children_count || employee.number_of_children || 0,
    is_disabled: employee.is_disabled || false,
    spouse_is_disabled: employee.spouse_is_disabled || false,
    resident_status: (employee.resident_status as 'resident' | 'non_resident') || 'resident',
    special_category: (employee.special_category as 'REP' | 'KNOWLEDGE_WORKER' | null) || null,
    employee_category: mapEmployeeCategory(employee.employee_category),
    epf_rate: employee.epf_rate || 11.0,
    ytd_income: employee.ytd_salary || 0,
    ytd_salary: employee.ytd_salary || 0,
    ytd_mtd: employee.ytd_mtd || 0,
    months_worked: employee.months_worked || 1,
    is_married: employee.is_married || false,
    spouse_is_working: employee.spouse_is_working || false,
    number_of_children: employee.number_of_children || employee.children_count || 0,
    remaining_months: employee.remaining_months || 11,
    mtd_accumulated: employee.mtd_accumulated || 0,
    epf_current_month: employee.epf_current_month || 0,
    epf_accumulated_ytd: employee.epf_accumulated_ytd || 0,
    zakat_current_month: employee.zakat_current_month || 0,
    zakat_accumulated_ytd: employee.zakat_accumulated_ytd || 0,
    mtd_accumulated_ytd: employee.mtd_accumulated_ytd || 0,
    epf_monthly_contribution: employee.epf_monthly_contribution || 0,
    full_name: employee.full_name,
    employee_id: employee.employee_id,
    department: employee.department,
    job_title: employee.job_title || employee.position,
    employment_type: employee.employment_type || 'Permanent',
    email: employee.email,
    date_of_birth: employee.date_of_birth,
    nationality: employee.nationality,
    company_id: employee.company_id || ''
  };
}

export async function calculateStatutoryDeductions(input: StatutoryCalculationInput): Promise<StatutoryDeductions> {
  const { grossPay, basicSalary, employee, useEnhancedEpfForBonus = false, bonusAmount = 0 } = input;
  
  console.log('🔍 Calculating statutory deductions for:', {
    employeeId: employee.id,
    grossPay,
    basicSalary,
    bonusAmount,
    useEnhancedEpfForBonus
  });

  try {
    // Calculate EPF
    let epfResult;
    if (useEnhancedEpfForBonus && bonusAmount > 0) {
      console.log('📊 Using enhanced EPF calculation for bonus');
      epfResult = await EPFCalculationService.calculateEPFContribution(
        grossPay,
        employee.nationality || 'Malaysian',
        employee.date_of_birth || '',
        true,
        employee.id,
        basicSalary
      );
    } else {
      epfResult = await EPFCalculationService.calculateEPFContribution(
        grossPay,
        employee.nationality || 'Malaysian',
        employee.date_of_birth || '',
        false,
        employee.id
      );
    }

    // Calculate SOCSO
    const socsoResult = await SOCSOService.calculateSOCSO(grossPay, employee.socso_category || 'category_1');

    // Calculate EIS
    const eisResult = await EISService.calculateEIS(grossPay);

    // Calculate HRDC (simple percentage)
    const hrdcRate = employee.hrdc_rate || 1.0;
    const hrdc = (grossPay * hrdcRate) / 100;

    // Calculate MTD using Python server
    let mtd = 0;
    let pythonResponse = null;
    try {
      console.log('🔥 Calculating MTD via Python server for employee:', employee.id);
      
      // Convert Employee to EmployeeForMTD
      const employeeForMTD = convertToEmployeeForMTD(employee);
      
      // Prepare calculation data for direct Python call
      const calculationData = EnhancedMTDService.preparePythonCalculationData(
        employeeForMTD,
        new Date().getMonth() + 1,
        {
          bonusThisMonth: bonusAmount,
          allowancesThisMonth: 0,
          otherBenefits: 0
        }
      );
      
      // Call Python service directly to get raw response
      pythonResponse = await EnhancedMTDService.callPythonMTDService(calculationData);
      
      // Extract MTD value from the response
      mtd = pythonResponse.mtd_final || pythonResponse.total_mtd || 0;
      
      console.log('✅ MTD calculated successfully via Python server:', mtd);
      console.log('🔍 Python response:', pythonResponse);
    } catch (error) {
      console.error('❌ MTD calculation via Python server failed:', error);
      console.log('⚠️ Using fallback MTD calculation (0.00)');
      mtd = 0;
      pythonResponse = null;
    }

    const deductions: StatutoryDeductions = {
      epf: epfResult.totalContribution,
      epf_employee: epfResult.employeeContribution,
      epf_employer: epfResult.employerContribution,
      socso: socsoResult.totalContribution,
      socso_employee: socsoResult.employeeContribution,
      socso_employer: socsoResult.employerContribution,
      eis: eisResult.totalContribution,
      eis_employee: eisResult.employeeContribution,
      eis_employer: eisResult.employerContribution,
      hrdc,
      mtd,
      python_response: pythonResponse
    };

    console.log('✅ Statutory deductions calculated:', deductions);
    return deductions;

  } catch (error) {
    console.error('❌ Error calculating statutory deductions:', error);
    
    // Return basic fallback calculations
    const fallbackEpf = (grossPay * 0.11);
    const fallbackSocso = Math.min(grossPay * 0.005, 24.50);
    const fallbackEis = Math.min(grossPay * 0.002, 7.70);
    const fallbackHrdc = (grossPay * 0.01);
    
    return {
      epf: fallbackEpf,
      epf_employee: fallbackEpf * 0.6364,
      epf_employer: fallbackEpf * 0.3636,
      socso: fallbackSocso,
      socso_employee: fallbackSocso * 0.4,
      socso_employer: fallbackSocso * 0.6,
      eis: fallbackEis,
      eis_employee: fallbackEis * 0.5,
      eis_employer: fallbackEis * 0.5,
      hrdc: fallbackHrdc,
      mtd: 0,
      python_response: null
    };
  }
}

/**
 * Legacy function signature for backward compatibility
 */
export async function calculateStatutoryDeductionsLegacy(
  grossPay: number,
  basicSalary: number,
  bonusAmount: number,
  nationality: string,
  dateOfBirth: string,
  options: {
    epfRate?: number;
    eisRate?: number;
    hrdcRate?: number;
    useEnhancedEpfForBonus?: boolean;
    employeeId?: string;
  } = {}
): Promise<StatutoryDeductions> {
  // Create a minimal employee object for the new function signature
  const employee: Employee = {
    id: options.employeeId || 'unknown',
    employee_id: options.employeeId || 'unknown', 
    full_name: 'Legacy Employee',
    basic_salary: basicSalary,
    department: 'Unknown',
    job_title: 'Unknown', 
    employment_type: 'Permanent',
    email: '',
    date_of_birth: dateOfBirth,
    nationality,
    epf_rate: options.epfRate,
    hrdc_rate: options.hrdcRate
  };

  const input: StatutoryCalculationInput = {
    grossPay,
    basicSalary,
    employee,
    useEnhancedEpfForBonus: options.useEnhancedEpfForBonus,
    bonusAmount
  };

  return calculateStatutoryDeductions(input);
}
