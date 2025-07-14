
import { EPFCalculationService } from "@/services/epfCalculationService";
import { SOCSOService } from "@/services/payroll/socso-service";
import { EISService } from "@/services/payroll/eis-service";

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
}

export interface StatutoryCalculationOptions {
  epfRate?: number;
  eisRate?: number;
  hrdcRate?: number;
  useEnhancedEpfForBonus?: boolean;
  employeeId?: string;
}

export const calculateEPFContribution = async (
  grossPay: number,
  basicSalary: number,
  bonus: number,
  nationality: string = 'Malaysian',
  dateOfBirth: string = '',
  useEnhancedEpfForBonus: boolean = false,
  employeeId?: string
): Promise<{ total: number; employee: number; employer: number; breakdown?: any }> => {
  console.log(`🔥 EPF Calculation Debug - calculateEPFContribution called:`);
  console.log(`   Gross Pay: RM${grossPay}`);
  console.log(`   Basic Salary: RM${basicSalary}`);
  console.log(`   Bonus: RM${bonus}`);
  console.log(`   Nationality: ${nationality}`);
  console.log(`   Date of Birth: ${dateOfBirth}`);
  console.log(`   Enhanced EPF: ${useEnhancedEpfForBonus}`);
  console.log(`   Employee ID: ${employeeId}`);
  
  try {
    const result = await EPFCalculationService.calculateEPFContribution(
      grossPay,
      nationality,
      dateOfBirth,
      useEnhancedEpfForBonus,
      employeeId,
      basicSalary
    );
    
    console.log(`🎯 EPF Service Result:`);
    console.log(`   Employee Contribution: RM${result.employeeContribution.toFixed(2)}`);
    console.log(`   Employer Contribution: RM${result.employerContribution.toFixed(2)}`);
    console.log(`   Total Contribution: RM${result.totalContribution.toFixed(2)}`);
    console.log(`   Category: ${result.category} ${result.ageGroup}`);
    
    return {
      total: result.totalContribution,
      employee: result.employeeContribution,
      employer: result.employerContribution,
      breakdown: result.breakdown
    };
  } catch (error) {
    console.error('❌ Error in EPF calculation, falling back to standard calculation:', error);
    
    // Fallback to standard EPF calculation
    const standardCeiling = 5000;
    const standardRate = 0.11; // 11%
    const epfableWage = Math.min(grossPay, standardCeiling);
    const employeeContribution = epfableWage * standardRate;
    const employerContribution = epfableWage * 0.12; // 12%
    const totalContribution = employeeContribution + employerContribution;
    
    console.log(`🔄 Fallback EPF Calculation: Employee ${standardRate * 100}%, Employer 12% of RM${epfableWage}`);
    
    return {
      total: Math.round(totalContribution * 100) / 100,
      employee: Math.round(employeeContribution * 100) / 100,
      employer: Math.round(employerContribution * 100) / 100
    };
  }
};

export const calculateSOCSOContribution = async (
  grossPay: number,
  dateOfBirth: string = ''
): Promise<{ employee: number; employer: number; total: number }> => {
  console.log(`📊 SOCSO Calculation: Using age-based table service for RM${grossPay}`);
  return await SOCSOService.calculateSOCSOContribution(grossPay, dateOfBirth);
};

export const calculateEISContribution = async (grossPay: number): Promise<{ employee: number; employer: number; total: number }> => {
  console.log(`📊 EIS Calculation: Using table-based service for RM${grossPay}`);
  return await EISService.calculateEISContribution(grossPay);
};

export const calculateHRDC = (grossPay: number): number => {
  // HRDC: 1% of gross pay (employer contribution)
  const rate = 0.01;
  const contribution = grossPay * rate;
  
  console.log(`HRDC Calculation: ${rate * 100}% of RM${grossPay} = RM${contribution.toFixed(2)}`);
  return Math.round(contribution * 100) / 100;
};

export const calculateStatutoryDeductions = async (
  grossPay: number, 
  basicSalary: number,
  bonus: number,
  nationality: string = 'Malaysian',
  dateOfBirth: string = '',
  options?: StatutoryCalculationOptions
): Promise<StatutoryDeductions & { epf_breakdown?: any }> => {
  console.log(`📊 Calculating statutory deductions:`);
  console.log(`   Gross pay: RM${grossPay}`);
  console.log(`   Basic salary: RM${basicSalary}`);
  console.log(`   Bonus: RM${bonus}`);
  console.log(`   Date of Birth: ${dateOfBirth}`);
  console.log(`   Employee ID: ${options?.employeeId}`);
  
  const epfResult = await calculateEPFContribution(
    grossPay, 
    basicSalary, 
    bonus, 
    nationality, 
    dateOfBirth, 
    options?.useEnhancedEpfForBonus,
    options?.employeeId
  );
  
  // Use age-based SOCSO calculation
  const socsoResult = await calculateSOCSOContribution(grossPay, dateOfBirth);
  
  // Use EIS calculation (applies to all ages)
  const eisResult = await calculateEISContribution(grossPay);
  
  const hrdc = calculateHRDC(grossPay);
  
  // Calculate MTD using enhanced service
  let mtd = 0;
  try {
    if (options?.employeeId) {
      const { EnhancedMTDService } = await import('@/services/payroll/enhanced-mtd-service');
      
      // Create employee object for MTD calculation
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();
      
      // For now, use basic employee data structure
      // In production, this should fetch from database
      const employeeForMTD = {
        id: options.employeeId,
        basic_salary: basicSalary,
        tax_category: 'KA1' as 'KA1' | 'KA2' | 'KA3',
        children_count: 0,
        is_disabled: false,
        spouse_is_disabled: false,
        resident_status: 'resident' as 'resident' | 'non_resident',
        special_category: null,
        epf_rate: 11,
        ytd_salary: grossPay * currentMonth, // Estimate based on current month
        ytd_mtd: 0,
        months_worked: currentMonth
      };
      
      const mtdResult = await EnhancedMTDService.calculateComprehensiveMTD({
        employee: employeeForMTD,
        month: currentMonth,
        year: currentYear
      });
      
      mtd = mtdResult.total_mtd;
      console.log(`✅ Enhanced MTD calculated: RM${mtd.toFixed(2)}`);
    } else {
      // Fallback to simple MTD service
      const { MTDService } = await import('@/services/payroll/mtd-service');
      const currentMonth = new Date().getMonth() + 1;
      
      const mtdResult = await MTDService.calculateMTD({
        current_month_salary: grossPay,
        ytd_salary: grossPay * currentMonth,
        ytd_mtd: 0,
        months_worked: currentMonth
      });
      
      mtd = mtdResult.monthly_mtd;
      console.log(`✅ Standard MTD calculated: RM${mtd.toFixed(2)}`);
    }
  } catch (error) {
    console.error('❌ MTD calculation failed, using placeholder:', error);
    mtd = 0;
  }

  const totalStatutory = epfResult.total + socsoResult.total + eisResult.total + hrdc + mtd;
  console.log(`💰 Total Statutory Deductions: RM${totalStatutory.toFixed(2)}`);
  console.log(`   EPF Total: RM${epfResult.total} (Employee: RM${epfResult.employee}, Employer: RM${epfResult.employer})`);
  console.log(`   SOCSO Total: RM${socsoResult.total} (Employee: RM${socsoResult.employee}, Employer: RM${socsoResult.employer})`);
  console.log(`   EIS Total: RM${eisResult.total} (Employee: RM${eisResult.employee}, Employer: RM${eisResult.employer})`);
  console.log(`   HRDC: RM${hrdc}`);
  console.log(`   MTD: RM${mtd}`);

  return { 
    epf: epfResult.total,
    epf_employee: epfResult.employee,
    epf_employer: epfResult.employer,
    socso: socsoResult.total,
    socso_employee: socsoResult.employee,
    socso_employer: socsoResult.employer,
    eis: eisResult.total,
    eis_employee: eisResult.employee,
    eis_employer: eisResult.employer,
    hrdc, 
    mtd,
    epf_breakdown: epfResult.breakdown
  };
};
