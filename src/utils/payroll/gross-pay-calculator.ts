
export interface PayrollInput {
  basicSalary: number;
  commission: number;
  bonus: number;
  overtimeAmount: number;
  allowances: { [key: string]: number };
}

export const calculateGrossPay = (input: PayrollInput): number => {
  const totalAllowances = Object.values(input.allowances).reduce((sum, amount) => sum + (amount || 0), 0);
  return input.basicSalary + input.commission + input.bonus + input.overtimeAmount + totalAllowances;
};

// Legacy function for backward compatibility
export const calculateGrossPayLegacy = (
  basicSalary: number,
  commission: number,
  bonus: number,
  overtimeAmount: number,
  allowances: { [key: string]: number },
  deductions: { [key: string]: number }
): number => {
  return calculateGrossPay({
    basicSalary,
    commission,
    bonus,
    overtimeAmount,
    allowances
  });
};
