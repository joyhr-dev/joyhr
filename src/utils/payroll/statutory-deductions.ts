import { Employee } from '@/hooks/useEmployeeData';
import { AllowanceService } from '@/services/allowance-service';
import { EPFCalculationService } from '@/services/epfCalculationService';
import { SOCSOService } from '@/services/payroll/socso-service';
import { EISService } from '@/services/payroll/eis-service';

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
  selectedPayrollMonth?: number;
  selectedPayrollYear?: number;
}

export async function calculateStatutoryDeductions(input: StatutoryCalculationInput): Promise<StatutoryDeductions> {
  const { grossPay, basicSalary, employee, useEnhancedEpfForBonus = false, bonusAmount = 0, selectedPayrollMonth, selectedPayrollYear } = input;
  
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

    // Calculate MTD using Python server directly
    let mtd = 0;
    let pythonResponse = null;
    try {
      console.log('🔥 Calculating MTD via Python server directly for employee:', employee.id);
      console.log('📊 Employee data for MTD calculation:', {
        id: employee.id,
        name: employee.full_name,
        basic_salary: employee.basic_salary,
        employee_category: employee.employee_category,
        ytd_salary: employee.ytd_salary,
        ytd_mtd: employee.ytd_mtd,
        is_married: employee.is_married,
        number_of_children: employee.number_of_children
      });
      
             // Prepare simple calculation data for Python server
       const calculationData = {
         basic_salary: employee.basic_salary || 0,
         monthly_allowance: 0, // Will be added from allowances
         months_remaining: (() => {
           // Use selected payroll month and year, or fallback to current date
           const payrollMonth = selectedPayrollMonth || new Date().getMonth() + 1;
           const payrollYear = selectedPayrollYear || new Date().getFullYear();
           
           // Calculate months remaining from selected month to December of same year
           if (payrollYear === 2025) {
             if (payrollMonth === 8) return 4;      // Aug: Sep, Oct, Nov, Dec
             if (payrollMonth === 9) return 3;      // Sep: Oct, Nov, Dec
             if (payrollMonth === 10) return 2;     // Oct: Nov, Dec
             if (payrollMonth === 11) return 1;     // Nov: Dec
             if (payrollMonth === 12) return 0;     // Dec: No months left
           }
           // For other years, calculate dynamically
           return Math.max(0, 12 - payrollMonth);
         })(),
         ytd_income: employee.ytd_salary || 0,
         ytd_epf: employee.epf_accumulated_ytd || 0,
         epf_monthly: 0, // Will be set to match the final deductions
         voluntary_epf: 0,
         ytd_mtd: employee.ytd_mtd || 0,
         ytd_zakat: employee.zakat_accumulated_ytd || 0,
         current_month_zakat: employee.zakat_current_month || 0,
         ytd_levy: 0,
         current_month_levy: 0,
         is_married: employee.is_married || false,
         spouse_is_working: employee.spouse_is_working || false,
         children_u18: employee.children_u18 || employee.number_of_children || employee.children_count || 0,
         children_studying_8k: employee.children_studying_8k || 0,
         disabled_children: employee.disabled_children || 0,
         disabled_children_studying: employee.disabled_children_studying || 0,
         ytd_additional_reliefs: 0,
         current_additional_reliefs: 0,
         current_additional_income: bonusAmount || 0, // Include bonus as additional income
         current_bik: 0,
         ytd_socso: 0,
         current_month_socso: 0, // Will be set to match the final deductions
         employee_category: (() => {
           if (employee.employee_category === 'REP') return 'rep';
           if (employee.employee_category === 'NON_RESIDENT') return 'non_resident';
           if (employee.employee_category === 'KNOWLEDGE_WORKER') return 'knowledge_worker';
           if (employee.employee_category === 'C_SUITE') return 'c_suite';
           return 'normal';
         })()
              };
       
       // IMPORTANT: Update the payload with the final calculated values that match the payroll preview
       // This ensures the Python server receives the same values that are displayed to the user
       // Using employeeContribution (not totalContribution) to match what the user sees
       calculationData.epf_monthly = epfResult.employeeContribution || 0;
       calculationData.current_month_socso = (socsoResult.employeeContribution || 0) + (eisResult.employeeContribution || 0);
       
       console.log('📤 Sending data to Python server:', calculationData);
             console.log('🔍 Key values being sent:');
       console.log('  - months_remaining:', calculationData.months_remaining);
       console.log('  - epf_monthly:', calculationData.epf_monthly);
       console.log('  - current_month_socso:', calculationData.current_month_socso);
       console.log('  - epfResult.employeeContribution (used in payload):', epfResult.employeeContribution);
       console.log('  - epfResult.totalContribution (used in deductions):', epfResult.totalContribution);
       console.log('  - socsoResult.employeeContribution (used in payload):', socsoResult.employeeContribution);
       console.log('  - eisResult.employeeContribution (used in payload):', eisResult.employeeContribution);
       console.log('  - socsoResult.totalContribution (used in deductions):', socsoResult.totalContribution);
       console.log('  - eisResult.totalContribution (used in deductions):', eisResult.totalContribution);
      
      // Call Python service directly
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

      pythonResponse = await response.json();
             console.log('✅ Raw Python response received:', pythonResponse);
       console.log('🔍 Python response keys:', Object.keys(pythonResponse));
       console.log('🔍 Python response final_mtd:', pythonResponse.final_mtd);
       console.log('🔍 Python response breakdown:', pythonResponse.breakdown);
      
      // Extract the actual result from the Python response
      // The Python server might wrap the result in a 'result' key
      const actualResult = pythonResponse.result || pythonResponse;
      console.log('🔍 Actual result extracted:', actualResult);
      console.log('🔍 Actual result keys:', Object.keys(actualResult));
      
                    // Extract MTD value directly from the actual result
       // Python server returns 'final_mtd', not 'mtd_final'
       mtd = actualResult.final_mtd || 0;
       
       console.log('✅ MTD calculated successfully via Python server:', mtd);
       console.log('🔍 Final MTD value to be used:', mtd);
       console.log('🔍 actualResult.final_mtd value:', actualResult.final_mtd);
       console.log('🔍 actualResult keys:', Object.keys(actualResult));
      
      // Update pythonResponse to contain the actual result for consistency
      pythonResponse = actualResult;
      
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
    ic_number: null,
    passport_number: null,
    gender: null,
    nationality,
    marital_status: null,
    race: null,
    religion: null,
    job_title: 'Unknown', 
    department: 'Unknown',
    start_date: new Date().toISOString(),
    employment_type: 'Permanent',
    probation_period: null,
    reporting_manager: null,
    work_location: null,
    epf_number: null,
    socso_number: null,
    eis_number: null,
    tax_number: null,
    address: null,
    city: null,
    state: null,
    postcode: null,
    phone: null,
    email: '',
    emergency_contact_name: null,
    emergency_contact_relation: null,
    emergency_contact_phone: null,
    bank_name: null,
    account_number: null,
    basic_salary: basicSalary,
    allowances: null,
    created_by: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    epf_category: null,
    epf_age_group: null,
    epf_category_override: null,
    epf_rate: options.epfRate || 11.0,
    eis_rate: options.eisRate || 0.2,
    hrdc_rate: options.hrdcRate || 1.0,
    socso_category: null,
    tax_exemption_status: null,
    epf_registration_date: null,
    statutory_notes: null,
    company_id: null,
    date_of_birth: dateOfBirth
  };

  const input: StatutoryCalculationInput = {
    grossPay,
    basicSalary,
    employee
  };

  return calculateStatutoryDeductions(input);
}
