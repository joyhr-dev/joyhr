
import { calculateStatutoryDeductions, StatutoryDeductions, StatutoryCalculationInput } from "./payroll/statutory-deductions";
import { calculateGrossPay } from "./payroll/gross-pay-calculator";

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

// Re-export types and functions for backward compatibility
export type { StatutoryDeductions } from "./payroll/statutory-deductions";
export { calculateGrossPay } from "./payroll/gross-pay-calculator";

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
  const grossPay = calculateGrossPay({
    basicSalary,
    commission,
    bonus,
    overtimeAmount,
    allowances
  });
  
  console.log('📊 Calculating statutory deductions:');
  console.log('   Gross pay: RM' + grossPay);
  console.log('   Basic salary: RM' + basicSalary);
  console.log('   Bonus: RM' + bonus);
  console.log('   Employee ID:', employeeId);

  // Create a minimal employee object for statutory deductions calculation
  const employee = {
    id: employeeId || 'unknown',
    employee_id: employeeId || 'unknown',
    full_name: 'Payroll Employee',
    basic_salary: basicSalary,
    department: 'Unknown',
    job_title: 'Unknown',
    employment_type: 'Permanent' as const,
    email: '',
    date_of_birth: dateOfBirth,
    nationality,
    epf_rate: epfRate,
    eis_rate: eisRate,
    hrdc_rate: hrdcRate,
    socso_category: socsoCategory,
    start_date: new Date().toISOString().split('T')[0]
  };

  // Calculate statutory deductions using new interface
  const input: StatutoryCalculationInput = {
    grossPay,
    basicSalary,
    employee,
    useEnhancedEpfForBonus,
    bonusAmount: bonus
  };

  const statutoryDeductions = await calculateStatutoryDeductions(input);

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
