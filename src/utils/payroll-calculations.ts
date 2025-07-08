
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
  epfRate?: number;
  eisRate?: number;
  hrdcRate?: number;
  socsoCategory?: string;
}

export interface PayrollCalculationResult {
  grossPay: number;
  statutoryDeductions: StatutoryDeductions;
  totalDeductions: number;
  netPay: number;
}

// EPF Contribution Rates 2024 (KWSP)
const EPF_RATES = {
  EMPLOYEE: 0.11, // 11%
  EMPLOYER: 0.12, // 12%
  CEILING: 5000 // Monthly ceiling
};

// EIS Contribution Rates 2024 (PERKESO Act 800)
const EIS_RATES = {
  EMPLOYEE: 0.002, // 0.2%
  EMPLOYER: 0.002, // 0.2%
  CEILING: 4000 // Monthly ceiling
};

// SOCSO Contribution Table 2024 (PERKESO Act 4) - Complete Table
const SOCSO_TABLE = [
  { min: 0, max: 30, employee: 0.10, employer: 0.40 },
  { min: 30.01, max: 50, employee: 0.15, employer: 0.60 },
  { min: 50.01, max: 70, employee: 0.20, employer: 0.80 },
  { min: 70.01, max: 100, employee: 0.30, employer: 1.20 },
  { min: 100.01, max: 140, employee: 0.40, employer: 1.60 },
  { min: 140.01, max: 200, employee: 0.60, employer: 2.40 },
  { min: 200.01, max: 300, employee: 0.85, employer: 3.40 },
  { min: 300.01, max: 400, employee: 1.10, employer: 4.40 },
  { min: 400.01, max: 500, employee: 1.40, employer: 5.60 },
  { min: 500.01, max: 600, employee: 1.70, employer: 6.80 },
  { min: 600.01, max: 700, employee: 2.00, employer: 8.00 },
  { min: 700.01, max: 800, employee: 2.30, employer: 9.20 },
  { min: 800.01, max: 900, employee: 2.60, employer: 10.40 },
  { min: 900.01, max: 1000, employee: 2.95, employer: 11.80 },
  { min: 1000.01, max: 1100, employee: 3.25, employer: 13.00 },
  { min: 1100.01, max: 1200, employee: 3.55, employer: 14.20 },
  { min: 1200.01, max: 1300, employee: 3.85, employer: 15.40 },
  { min: 1300.01, max: 1400, employee: 4.15, employer: 16.60 },
  { min: 1400.01, max: 1500, employee: 4.35, employer: 17.40 },
  { min: 1500.01, max: 1600, employee: 4.65, employer: 18.60 },
  { min: 1600.01, max: 1700, employee: 4.95, employer: 19.80 },
  { min: 1700.01, max: 1800, employee: 5.25, employer: 21.00 },
  { min: 1800.01, max: 1900, employee: 5.55, employer: 22.20 },
  { min: 1900.01, max: 2000, employee: 6.05, employer: 24.20 },
  { min: 2000.01, max: 2100, employee: 6.35, employer: 25.40 },
  { min: 2100.01, max: 2200, employee: 6.65, employer: 26.60 },
  { min: 2200.01, max: 2300, employee: 6.95, employer: 27.80 },
  { min: 2300.01, max: 2400, employee: 7.25, employer: 29.00 },
  { min: 2400.01, max: 2500, employee: 7.75, employer: 31.00 },
  { min: 2500.01, max: 2600, employee: 8.05, employer: 32.20 },
  { min: 2600.01, max: 2700, employee: 8.35, employer: 33.40 },
  { min: 2700.01, max: 2800, employee: 8.65, employer: 34.60 },
  { min: 2800.01, max: 2900, employee: 8.95, employer: 35.80 },
  { min: 2900.01, max: 3000, employee: 9.45, employer: 37.80 },
  { min: 3000.01, max: 3100, employee: 9.75, employer: 39.00 },
  { min: 3100.01, max: 3200, employee: 10.05, employer: 40.20 },
  { min: 3200.01, max: 3300, employee: 10.35, employer: 41.40 },
  { min: 3300.01, max: 3400, employee: 10.65, employer: 42.60 },
  { min: 3400.01, max: 3500, employee: 11.15, employer: 44.60 },
  { min: 3500.01, max: 3600, employee: 11.45, employer: 45.80 },
  { min: 3600.01, max: 3700, employee: 11.75, employer: 47.00 },
  { min: 3700.01, max: 3800, employee: 12.05, employer: 48.20 },
  { min: 3800.01, max: 3900, employee: 12.35, employer: 49.40 },
  { min: 3900.01, max: 4000, employee: 12.85, employer: 51.40 }
];

// MTD Tax Brackets 2024 (LHDN) - Updated Progressive Rates
const MTD_TAX_BRACKETS = [
  { min: 0, max: 5000, rate: 0, description: "First RM5,000" },
  { min: 5001, max: 20000, rate: 1, description: "Next RM15,000" },
  { min: 20001, max: 35000, rate: 3, description: "Next RM15,000" },
  { min: 35001, max: 50000, rate: 8, description: "Next RM15,000" },
  { min: 50001, max: 70000, rate: 13, description: "Next RM20,000" },
  { min: 70001, max: 100000, rate: 21, description: "Next RM30,000" },
  { min: 100001, max: 250000, rate: 24, description: "Next RM150,000" },
  { min: 250001, max: 400000, rate: 24.5, description: "Next RM150,000" },
  { min: 400001, max: 600000, rate: 25, description: "Next RM200,000" },
  { min: 600001, max: 1000000, rate: 26, description: "Next RM400,000" },
  { min: 1000001, max: 2000000, rate: 28, description: "Next RM1,000,000" },
  { min: 2000001, max: Infinity, rate: 30, description: "Exceeding RM2,000,000" }
];

// HRDC Rates - Enhanced calculation
const HRDC_RATES = {
  EMPLOYER: 0.01, // 1% for employers with 10+ employees
  CEILING: null // No ceiling for HRDC
};

export const calculateGrossPay = (input: PayrollCalculationInput): number => {
  const totalAllowances = Object.values(input.allowances).reduce((sum, amount) => sum + (amount || 0), 0);
  return input.basicSalary + input.commission + input.bonus + input.overtimeAmount + totalAllowances;
};

export const calculateEPFContribution = (grossPay: number): number => {
  // EPF employee contribution: 11% of gross pay, capped at RM5,000
  const epfableWage = Math.min(grossPay, EPF_RATES.CEILING);
  const contribution = epfableWage * EPF_RATES.EMPLOYEE;
  
  console.log(`EPF Calculation: Gross Pay: RM${grossPay}, EPFable Wage: RM${epfableWage}, Contribution: RM${contribution.toFixed(2)}`);
  
  return Math.round(contribution * 100) / 100; // Round to 2 decimal places
};

export const calculateEISContribution = (grossPay: number): number => {
  // EIS employee contribution: 0.2% of gross pay, capped at RM4,000
  const eisableWage = Math.min(grossPay, EIS_RATES.CEILING);
  const contribution = eisableWage * EIS_RATES.EMPLOYEE;
  
  console.log(`EIS Calculation: Gross Pay: RM${grossPay}, EISable Wage: RM${eisableWage}, Contribution: RM${contribution.toFixed(2)}`);
  
  return Math.round(contribution * 100) / 100; // Round to 2 decimal places
};

export const calculateSOCSO = (grossPay: number): number => {
  // SOCSO contributions only apply to wages ≤ RM4,000
  if (grossPay > 4000) {
    console.log(`SOCSO Calculation: Gross Pay RM${grossPay} exceeds ceiling, no contribution required`);
    return 0;
  }

  // Find the appropriate SOCSO bracket using the complete table
  for (const bracket of SOCSO_TABLE) {
    if (grossPay >= bracket.min && grossPay <= bracket.max) {
      console.log(`SOCSO Calculation: Gross Pay: RM${grossPay}, Bracket: RM${bracket.min}-${bracket.max}, Employee Contribution: RM${bracket.employee.toFixed(2)}`);
      return bracket.employee;
    }
  }

  console.log(`SOCSO Calculation: No bracket found for Gross Pay: RM${grossPay}`);
  return 0;
};

export const calculateMTD = (grossPay: number): number => {
  // Project annual income
  const annualIncome = grossPay * 12;
  
  // Enhanced personal relief calculation
  const personalRelief = 12000; // Basic personal relief for resident
  const chargeableIncome = Math.max(0, annualIncome - personalRelief);
  
  console.log(`MTD Calculation: Annual Income: RM${annualIncome}, Personal Relief: RM${personalRelief}, Chargeable Income: RM${chargeableIncome}`);
  
  if (chargeableIncome === 0) {
    return 0;
  }

  let tax = 0;
  let remainingIncome = chargeableIncome;

  // Calculate progressive tax using updated brackets
  for (const bracket of MTD_TAX_BRACKETS) {
    if (remainingIncome <= 0) break;

    const bracketWidth = bracket.max === Infinity ? remainingIncome : Math.min(bracket.max, chargeableIncome) - Math.max(bracket.min - 1, 0);
    const taxableInBracket = Math.min(bracketWidth, remainingIncome);
    
    if (taxableInBracket > 0) {
      const bracketTax = taxableInBracket * (bracket.rate / 100);
      tax += bracketTax;
      remainingIncome -= taxableInBracket;
      
      console.log(`MTD Bracket: ${bracket.description}, Taxable: RM${taxableInBracket}, Rate: ${bracket.rate}%, Tax: RM${bracketTax.toFixed(2)}`);
    }

    if (bracket.max === Infinity) break;
  }

  // Return monthly MTD
  const monthlyMTD = tax / 12;
  console.log(`MTD Calculation: Total Annual Tax: RM${tax.toFixed(2)}, Monthly MTD: RM${monthlyMTD.toFixed(2)}`);
  
  return Math.round(monthlyMTD * 100) / 100; // Round to 2 decimal places
};

export const calculateHRDC = (grossPay: number): number => {
  // HRDC calculation: 1% of gross pay (employer contribution)
  // Note: This is typically paid by employer, but shown for transparency
  const contribution = grossPay * HRDC_RATES.EMPLOYER;
  
  console.log(`HRDC Calculation: Gross Pay: RM${grossPay}, Contribution: RM${contribution.toFixed(2)}`);
  
  return Math.round(contribution * 100) / 100; // Round to 2 decimal places
};

export const calculateStatutoryDeductions = (grossPay: number, rates?: {
  epfRate?: number;
  eisRate?: number;
  hrdcRate?: number;
}): StatutoryDeductions => {
  console.log(`Calculating statutory deductions for gross pay: RM${grossPay}`);
  
  const epf = calculateEPFContribution(grossPay);
  const socso = calculateSOCSO(grossPay);
  const eis = calculateEISContribution(grossPay);
  const hrdc = calculateHRDC(grossPay);
  const mtd = calculateMTD(grossPay);

  const totalStatutory = epf + socso + eis + hrdc + mtd;
  console.log(`Total Statutory Deductions: RM${totalStatutory.toFixed(2)} (EPF: ${epf.toFixed(2)}, SOCSO: ${socso.toFixed(2)}, EIS: ${eis.toFixed(2)}, HRDC: ${hrdc.toFixed(2)}, MTD: ${mtd.toFixed(2)})`);

  return { epf, socso, eis, hrdc, mtd };
};

export const calculatePayroll = (input: PayrollCalculationInput): PayrollCalculationResult => {
  console.log('Starting payroll calculation with input:', input);
  
  const grossPay = calculateGrossPay(input);
  const statutoryDeductions = calculateStatutoryDeductions(grossPay, {
    epfRate: input.epfRate,
    eisRate: input.eisRate,
    hrdcRate: input.hrdcRate
  });
  
  const totalStatutoryDeductions = Object.values(statutoryDeductions).reduce((sum, amount) => sum + amount, 0);
  const totalOtherDeductions = Object.values(input.deductions).reduce((sum, amount) => sum + (amount || 0), 0);
  const totalDeductions = totalStatutoryDeductions + totalOtherDeductions;
  const netPay = grossPay - totalDeductions;

  console.log(`Payroll Summary: Gross Pay: RM${grossPay}, Total Deductions: RM${totalDeductions.toFixed(2)}, Net Pay: RM${netPay.toFixed(2)}`);

  return {
    grossPay,
    statutoryDeductions,
    totalDeductions,
    netPay
  };
};
