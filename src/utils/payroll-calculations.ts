
import { EPFCalculationService } from "@/services/epfCalculationService";

export interface StatutoryDeductions {
  epf: number;
  socso: number;
  eis: number;
  hrdc: number;
  mtd: number;
}

export interface PayrollCalculationInput {
  basicSalary: number;
  commission: number;
  bonus: number;
  overtimeAmount: number;
  allowances: { [key: string]: number };
  deductions: { [key: string]: number };
  nationality?: string;
  dateOfBirth?: string;
  epfRate?: number;
  eisRate?: number;
  hrdcRate?: number;
  socsoCategory?: string;
  useEnhancedEpfForBonus?: boolean;
  employeeId?: string;
}

export interface PayrollCalculationResult {
  grossPay: number;
  statutoryDeductions: StatutoryDeductions;
  totalDeductions: number;
  netPay: number;
}

export const calculateGrossPay = (input: PayrollCalculationInput): number => {
  const totalAllowances = Object.values(input.allowances).reduce((sum, amount) => sum + (amount || 0), 0);
  return input.basicSalary + input.commission + input.bonus + input.overtimeAmount + totalAllowances;
};

export const calculateEPFContribution = async (
  grossPay: number,
  basicSalary: number,
  bonus: number,
  nationality: string = 'Malaysian',
  dateOfBirth: string = '',
  useEnhancedEpfForBonus: boolean = false,
  employeeId?: string
): Promise<number> => {
  console.log(`🔥 EPF Calculation Debug - calculateEPFContribution called:`);
  console.log(`   Gross Pay: RM${grossPay}`);
  console.log(`   Basic Salary: RM${basicSalary}`);
  console.log(`   Bonus: RM${bonus}`);
  console.log(`   Nationality: ${nationality}`);
  console.log(`   Date of Birth: ${dateOfBirth}`);
  console.log(`   Enhanced EPF: ${useEnhancedEpfForBonus}`);
  console.log(`   Employee ID: ${employeeId}`);
  
  // Enhanced EPF Logic (takes precedence)
  if (useEnhancedEpfForBonus && bonus > 0 && basicSalary <= 5000 && grossPay > 5000) {
    const contribution = Math.ceil(grossPay * 0.13);
    
    console.log(`✅ Enhanced EPF Applied: Employee qualifies for 13% EPF rate`);
    console.log(`   - Basic Salary: RM${basicSalary} (≤ RM5,000)`);
    console.log(`   - Bonus: RM${bonus} (> 0)`);
    console.log(`   - Total Monthly Wages: RM${grossPay} (> RM5,000)`);
    console.log(`   - Enhanced EPF Calculation: 13% of RM${grossPay} = RM${contribution}`);
    
    return contribution;
  }
  
  // Use new EPF calculation service with employee ID for override support
  try {
    const result = await EPFCalculationService.calculateEPFContribution(
      grossPay,
      nationality,
      dateOfBirth,
      false, // We handle enhanced EPF above
      employeeId // Pass employee ID for override support
    );
    
    console.log(`🎯 EPF Service Result:`);
    console.log(`   Employee Contribution: RM${result.employeeContribution.toFixed(2)}`);
    console.log(`   Employer Contribution: RM${result.employerContribution.toFixed(2)}`);
    console.log(`   Total Contribution: RM${result.totalContribution.toFixed(2)}`);
    console.log(`   Category: ${result.category} ${result.ageGroup}`);
    
    // For payroll processing, we typically return the total contribution
    // But let's verify this is what's expected
    console.log(`💼 Returning total contribution for payroll: RM${result.totalContribution}`);
    
    return result.totalContribution;
  } catch (error) {
    console.error('❌ Error in EPF calculation, falling back to standard calculation:', error);
  }
  
  // Fallback to standard EPF calculation
  const standardCeiling = 5000;
  const standardRate = 0.11; // 11%
  const epfableWage = Math.min(grossPay, standardCeiling);
  const contribution = epfableWage * standardRate;
  
  console.log(`🔄 Fallback EPF Calculation: ${standardRate * 100}% of RM${epfableWage} = RM${contribution.toFixed(2)}`);
  
  if (bonus > 0 && basicSalary <= standardCeiling && grossPay > standardCeiling && !useEnhancedEpfForBonus) {
    console.log(`⚠️  Note: Employee may qualify for Enhanced EPF but it was not selected`);
  }
  
  return Math.round(contribution * 100) / 100;
};

export const calculateEISContribution = (grossPay: number): number => {
  // EIS: 0.2% of gross pay, capped at RM4,000
  // Note: Rates will be configurable later via database tables
  const ceiling = 4000;
  const rate = 0.002; // 0.2%
  
  const eisableWage = Math.min(grossPay, ceiling);
  const contribution = eisableWage * rate;
  
  console.log(`EIS Calculation: ${rate * 100}% of RM${eisableWage} = RM${contribution.toFixed(2)}`);
  return Math.round(contribution * 100) / 100;
};

export const calculateSOCSO = (grossPay: number): number => {
  // SOCSO contributions only apply to wages ≤ RM4,000
  // Note: Will be replaced with configurable table-based calculation later
  if (grossPay > 4000) {
    console.log(`SOCSO Calculation: Gross Pay RM${grossPay} exceeds ceiling, no contribution required`);
    return 0;
  }

  // Simplified calculation - will be replaced with proper table lookup
  let contribution = 0;
  if (grossPay <= 30) contribution = 0.10;
  else if (grossPay <= 50) contribution = 0.15;
  else if (grossPay <= 70) contribution = 0.20;
  else if (grossPay <= 100) contribution = 0.30;
  else if (grossPay <= 140) contribution = 0.40;
  else if (grossPay <= 200) contribution = 0.60;
  else if (grossPay <= 300) contribution = 0.85;
  else if (grossPay <= 400) contribution = 1.10;
  else if (grossPay <= 500) contribution = 1.40;
  else if (grossPay <= 600) contribution = 1.70;
  else if (grossPay <= 700) contribution = 2.00;
  else if (grossPay <= 800) contribution = 2.30;
  else if (grossPay <= 900) contribution = 2.60;
  else if (grossPay <= 1000) contribution = 2.95;
  else if (grossPay <= 1100) contribution = 3.25;
  else if (grossPay <= 1200) contribution = 3.55;
  else if (grossPay <= 1300) contribution = 3.85;
  else if (grossPay <= 1400) contribution = 4.15;
  else if (grossPay <= 1500) contribution = 4.35;
  else if (grossPay <= 1600) contribution = 4.65;
  else if (grossPay <= 1700) contribution = 4.95;
  else if (grossPay <= 1800) contribution = 5.25;
  else if (grossPay <= 1900) contribution = 5.55;
  else if (grossPay <= 2000) contribution = 6.05;
  else if (grossPay <= 2100) contribution = 6.35;
  else if (grossPay <= 2200) contribution = 6.65;
  else if (grossPay <= 2300) contribution = 6.95;
  else if (grossPay <= 2400) contribution = 7.25;
  else if (grossPay <= 2500) contribution = 7.75;
  else if (grossPay <= 2600) contribution = 8.05;
  else if (grossPay <= 2700) contribution = 8.35;
  else if (grossPay <= 2800) contribution = 8.65;
  else if (grossPay <= 2900) contribution = 8.95;
  else if (grossPay <= 3000) contribution = 9.45;
  else if (grossPay <= 3100) contribution = 9.75;
  else if (grossPay <= 3200) contribution = 10.05;
  else if (grossPay <= 3300) contribution = 10.35;
  else if (grossPay <= 3400) contribution = 10.65;
  else if (grossPay <= 3500) contribution = 11.15;
  else if (grossPay <= 3600) contribution = 11.45;
  else if (grossPay <= 3700) contribution = 11.75;
  else if (grossPay <= 3800) contribution = 12.05;
  else if (grossPay <= 3900) contribution = 12.35;
  else if (grossPay <= 4000) contribution = 12.85;

  console.log(`SOCSO Calculation: Gross Pay: RM${grossPay}, Employee Contribution: RM${contribution.toFixed(2)}`);
  return contribution;
};

export const calculateMTD = (grossPay: number): number => {
  // Simplified MTD calculation - will be replaced with configurable tax tables later
  const annualIncome = grossPay * 12;
  const personalRelief = 12000;
  const chargeableIncome = Math.max(0, annualIncome - personalRelief);
  
  console.log(`MTD Calculation: Annual Income: RM${annualIncome}, Chargeable Income: RM${chargeableIncome}`);
  
  if (chargeableIncome === 0) return 0;

  let tax = 0;
  let remainingIncome = chargeableIncome;

  // Simplified progressive tax brackets - will be configurable later
  const brackets = [
    { max: 5000, rate: 0 },
    { max: 20000, rate: 1 },
    { max: 35000, rate: 3 },
    { max: 50000, rate: 8 },
    { max: 70000, rate: 13 },
    { max: 100000, rate: 21 },
    { max: 250000, rate: 24 },
    { max: 400000, rate: 24.5 },
    { max: 600000, rate: 25 },
    { max: 1000000, rate: 26 },
    { max: 2000000, rate: 28 },
    { max: Infinity, rate: 30 }
  ];

  let previousMax = 0;
  for (const bracket of brackets) {
    if (remainingIncome <= 0) break;
    
    const bracketWidth = bracket.max === Infinity ? remainingIncome : Math.min(bracket.max - previousMax, remainingIncome);
    if (bracketWidth > 0) {
      const bracketTax = bracketWidth * (bracket.rate / 100);
      tax += bracketTax;
      remainingIncome -= bracketWidth;
    }
    previousMax = bracket.max;
    
    if (bracket.max === Infinity) break;
  }

  const monthlyMTD = tax / 12;
  console.log(`MTD Calculation: Annual Tax: RM${tax.toFixed(2)}, Monthly MTD: RM${monthlyMTD.toFixed(2)}`);
  
  return Math.round(monthlyMTD * 100) / 100;
};

export const calculateHRDC = (grossPay: number): number => {
  // HRDC: 1% of gross pay (employer contribution)
  // Note: Will be configurable later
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
  options?: {
    epfRate?: number;
    eisRate?: number;
    hrdcRate?: number;
    useEnhancedEpfForBonus?: boolean;
    employeeId?: string;
  }
): Promise<StatutoryDeductions> => {
  console.log(`📊 Calculating statutory deductions:`);
  console.log(`   Gross pay: RM${grossPay}`);
  console.log(`   Basic salary: RM${basicSalary}`);
  console.log(`   Bonus: RM${bonus}`);
  console.log(`   Employee ID: ${options?.employeeId}`);
  
  const epf = await calculateEPFContribution(
    grossPay, 
    basicSalary, 
    bonus, 
    nationality, 
    dateOfBirth, 
    options?.useEnhancedEpfForBonus,
    options?.employeeId
  );
  const socso = calculateSOCSO(grossPay);
  const eis = calculateEISContribution(grossPay);
  const hrdc = calculateHRDC(grossPay);
  const mtd = calculateMTD(grossPay);

  const totalStatutory = epf + socso + eis + hrdc + mtd;
  console.log(`💰 Total Statutory Deductions: RM${totalStatutory.toFixed(2)}`);
  console.log(`   EPF: RM${epf}`);
  console.log(`   SOCSO: RM${socso}`);
  console.log(`   EIS: RM${eis}`);
  console.log(`   HRDC: RM${hrdc}`);
  console.log(`   MTD: RM${mtd}`);

  return { epf, socso, eis, hrdc, mtd };
};

export const calculatePayroll = async (input: PayrollCalculationInput): Promise<PayrollCalculationResult> => {
  console.log('🚀 Starting payroll calculation with input:', input);
  
  const grossPay = calculateGrossPay(input);
  const statutoryDeductions = await calculateStatutoryDeductions(
    grossPay, 
    input.basicSalary,
    input.bonus,
    input.nationality || 'Malaysian',
    input.dateOfBirth || '',
    {
      epfRate: input.epfRate,
      eisRate: input.eisRate,
      hrdcRate: input.hrdcRate,
      useEnhancedEpfForBonus: input.useEnhancedEpfForBonus,
      employeeId: input.employeeId
    }
  );
  
  const totalStatutoryDeductions = Object.values(statutoryDeductions).reduce((sum, amount) => sum + amount, 0);
  const totalOtherDeductions = Object.values(input.deductions).reduce((sum, amount) => sum + (amount || 0), 0);
  const totalDeductions = totalStatutoryDeductions + totalOtherDeductions;
  const netPay = grossPay - totalDeductions;

  console.log(`📋 Payroll Summary: Gross Pay: RM${grossPay}, Total Deductions: RM${totalDeductions.toFixed(2)}, Net Pay: RM${netPay.toFixed(2)}`);

  return {
    grossPay,
    statutoryDeductions,
    totalDeductions,
    netPay
  };
};
