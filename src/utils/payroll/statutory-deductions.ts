
import { EPFCalculationService } from "@/services/epfCalculationService";

export interface StatutoryDeductions {
  epf: number;
  epf_employee?: number;
  epf_employer?: number;
  socso: number;
  eis: number;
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

export const calculateEISContribution = (grossPay: number): number => {
  // EIS: 0.2% of gross pay, capped at RM4,000
  const ceiling = 4000;
  const rate = 0.002; // 0.2%
  
  const eisableWage = Math.min(grossPay, ceiling);
  const contribution = eisableWage * rate;
  
  console.log(`EIS Calculation: ${rate * 100}% of RM${eisableWage} = RM${contribution.toFixed(2)}`);
  return Math.round(contribution * 100) / 100;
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
  
  // Import SOCSO and MTD calculations
  const { calculateSOCSO } = await import('./socso-calculations');
  const { calculateMTD } = await import('./mtd-calculations');
  
  const socso = calculateSOCSO(grossPay);
  const eis = calculateEISContribution(grossPay);
  const hrdc = calculateHRDC(grossPay);
  const mtd = calculateMTD(grossPay);

  const totalStatutory = epfResult.total + socso + eis + hrdc + mtd;
  console.log(`💰 Total Statutory Deductions: RM${totalStatutory.toFixed(2)}`);
  console.log(`   EPF Total: RM${epfResult.total} (Employee: RM${epfResult.employee}, Employer: RM${epfResult.employer})`);
  console.log(`   SOCSO: RM${socso}`);
  console.log(`   EIS: RM${eis}`);
  console.log(`   HRDC: RM${hrdc}`);
  console.log(`   MTD: RM${mtd}`);

  return { 
    epf: epfResult.total,
    epf_employee: epfResult.employee,
    epf_employer: epfResult.employer,
    socso, 
    eis, 
    hrdc, 
    mtd,
    epf_breakdown: epfResult.breakdown
  };
};
