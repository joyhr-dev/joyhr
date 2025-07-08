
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

export const calculateGrossPay = (input: PayrollCalculationInput): number => {
  const totalAllowances = Object.values(input.allowances).reduce((sum, amount) => sum + (amount || 0), 0);
  return input.basicSalary + input.commission + input.bonus + input.overtimeAmount + totalAllowances;
};

export const calculateStatutoryDeductions = (grossPay: number, rates?: {
  epfRate?: number;
  eisRate?: number;
  hrdcRate?: number;
}): StatutoryDeductions => {
  // EPF calculation (employee contribution 11%)
  const epfRate = (rates?.epfRate || 11) / 100;
  const epf = Math.min(grossPay * epfRate, 5000 * epfRate);

  // SOCSO calculation (updated tiered system)
  let socso = 0;
  if (grossPay <= 4000) {
    if (grossPay <= 30) socso = 0.10;
    else if (grossPay <= 50) socso = 0.15;
    else if (grossPay <= 70) socso = 0.20;
    else if (grossPay <= 100) socso = 0.30;
    else if (grossPay <= 140) socso = 0.40;
    else if (grossPay <= 200) socso = 0.60;
    else if (grossPay <= 300) socso = 0.85;
    else if (grossPay <= 400) socso = 1.10;
    else if (grossPay <= 500) socso = 1.40;
    else if (grossPay <= 1000) socso = 2.95;
    else if (grossPay <= 1500) socso = 4.35;
    else if (grossPay <= 2000) socso = 6.05;
    else if (grossPay <= 2500) socso = 7.75;
    else if (grossPay <= 3000) socso = 9.45;
    else if (grossPay <= 3500) socso = 11.15;
    else if (grossPay <= 4000) socso = 12.85;
    else socso = Math.min(grossPay * 0.005, 19.75);
  }

  // EIS calculation (employee contribution 0.2%)
  const eisRate = (rates?.eisRate || 0.2) / 100;
  const eis = Math.min(grossPay * eisRate, 4000 * eisRate);

  // HRDC calculation (1%)
  const hrdcRate = (rates?.hrdcRate || 1) / 100;
  const hrdc = grossPay * hrdcRate;

  // Simplified MTD calculation
  const mtd = calculateSimplifiedMTD(grossPay);

  return { epf, socso, eis, hrdc, mtd };
};

const calculateSimplifiedMTD = (grossPay: number): number => {
  const annualIncome = grossPay * 12;
  const reliefs = 12000; // Basic personal relief
  const chargeableIncome = Math.max(0, annualIncome - reliefs);
  
  let mtd = 0;
  if (chargeableIncome > 0) {
    if (chargeableIncome <= 5000) mtd = 0;
    else if (chargeableIncome <= 20000) mtd = (chargeableIncome - 5000) * 0.01;
    else if (chargeableIncome <= 35000) mtd = 150 + (chargeableIncome - 20000) * 0.03;
    else if (chargeableIncome <= 50000) mtd = 600 + (chargeableIncome - 35000) * 0.08;
    else if (chargeableIncome <= 70000) mtd = 1800 + (chargeableIncome - 50000) * 0.13;
    else if (chargeableIncome <= 100000) mtd = 4400 + (chargeableIncome - 70000) * 0.21;
    else mtd = 10700 + (chargeableIncome - 100000) * 0.24;
    
    mtd = mtd / 12; // Monthly MTD
  }
  
  return mtd;
};

export const calculatePayroll = (input: PayrollCalculationInput): PayrollCalculationResult => {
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

  return {
    grossPay,
    statutoryDeductions,
    totalDeductions,
    netPay
  };
};
