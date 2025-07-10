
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

export interface PayrollCalculationParams {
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

export const calculatePayroll = async (params: PayrollCalculationParams): Promise<PayrollCalculationResult> => {
  console.log('🚀 Starting payroll calculation with input:', params);
  
  const {
    basicSalary,
    commission,
    bonus,
    overtimeAmount,
    allowances = {},
    deductions = {},
    nationality = 'Malaysian',
    dateOfBirth,
    epfRate,
    eisRate,
    hrdcRate,
    socsoCategory,
    useEnhancedEpfForBonus = false,
    employeeId
  } = params;

  // Calculate gross pay
  const totalAllowances = Object.values(allowances).reduce((sum, amount) => sum + (amount || 0), 0);
  const grossPay = basicSalary + commission + bonus + overtimeAmount + totalAllowances;
  
  console.log('📊 Calculating statutory deductions:');
  console.log('   Gross pay: RM' + grossPay);
  console.log('   Basic salary: RM' + basicSalary);
  console.log('   Bonus: RM' + bonus);
  console.log('   Employee ID:', employeeId);

  // Calculate statutory deductions - Fixed: passing all required arguments
  const statutoryDeductions = await calculateStatutoryDeductions(
    grossPay,
    basicSalary,
    bonus,
    nationality,
    dateOfBirth,
    {
      epfRate,
      eisRate,
      hrdcRate,
      useEnhancedEpfForBonus,
      employeeId
    }
  );

  // Calculate total deductions
  const totalCustomDeductions = Object.values(deductions).reduce((sum, amount) => sum + (Number(amount) || 0), 0);
  const totalStatutoryDeductions = statutoryDeductions.epf + statutoryDeductions.socso + statutoryDeductions.eis + statutoryDeductions.mtd;
  const totalDeductions = totalCustomDeductions + totalStatutoryDeductions;

  console.log('💰 Total Custom Deductions: RM' + totalCustomDeductions.toFixed(2));
  console.log('💰 Total Statutory Deductions: RM' + totalStatutoryDeductions.toFixed(2));
  console.log('💰 Total All Deductions: RM' + totalDeductions.toFixed(2));

  // Calculate net pay
  const netPay = grossPay - totalDeductions;

  console.log('💰 Final Net Pay: RM' + netPay.toFixed(2));

  return {
    grossPay: Number(grossPay.toFixed(2)),
    netPay: Number(netPay.toFixed(2)),
    totalDeductions: Number(totalDeductions.toFixed(2)),
    statutoryDeductions: {
      epf: Number(statutoryDeductions.epf.toFixed(2)),
      epf_employee: Number((statutoryDeductions.epf_employee || 0).toFixed(2)),
      epf_employer: Number((statutoryDeductions.epf_employer || 0).toFixed(2)),
      socso: Number(statutoryDeductions.socso.toFixed(2)),
      eis: Number(statutoryDeductions.eis.toFixed(2)),
      hrdc: Number(statutoryDeductions.hrdc.toFixed(2)),
      mtd: Number(statutoryDeductions.mtd.toFixed(2))
    }
  };
};
