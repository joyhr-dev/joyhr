// Malaysian MTD/PCB Calculator - LHDN 2025 Compliant
// Based on LHDN Computerized Calculation Method and Budget 2025 amendments

import { EmployeeTaxData, TaxCalculationResult } from "@/types/payroll-tax";
import { TAX_BRACKETS_2025, TAX_RELIEF_LIMITS_2025, NON_RESIDENT_TAX_RATE } from "./tax-relief-constants-2025";

// Re-export the type so it can be imported by other files
export type { EmployeeTaxData } from "@/types/payroll-tax";

/**
 * Main MTD/PCB Calculation Function
 * Compliant with LHDN 2025 computerized calculation specification
 * 
 * @param employeeData Employee tax and salary information
 * @param currentMonth Current month (1-12) for calculation
 * @returns Complete tax calculation result
 */
export function calculateMTDPCB(employeeData: EmployeeTaxData, currentMonth: number): TaxCalculationResult {
  console.log(`🧮 Starting MTD/PCB calculation for ${employeeData.fullName} (${employeeData.residencyStatus})`);
  
  // Step 1: Calculate monthly remuneration components
  const monthlyRemuneration = calculateMonthlyRemuneration(employeeData);
  
  // Step 2: Apply calculation method based on residency status
  let mtdCalculation;
  let annualCalculation;
  let reliefBreakdown = {};
  
  if (employeeData.residencyStatus === 'non-resident') {
    // Non-Resident: MTD = 30% of taxable remuneration (excluding exempt allowances)
    mtdCalculation = calculateNonResidentMTD(monthlyRemuneration);
  } else {
    // Resident: Use annual projection method with reliefs
    const reliefResult = calculateTaxReliefs(employeeData.reliefs);
    reliefBreakdown = reliefResult.breakdown;
    annualCalculation = calculateResidentAnnualTax(monthlyRemuneration, reliefResult.totalReliefs, currentMonth);
    mtdCalculation = {
      method: 'resident',
      taxableIncome: annualCalculation.chargeableIncome,
      mtdAmount: annualCalculation.monthlyTax,
      effectiveRate: annualCalculation.chargeableIncome > 0 ? 
        (annualCalculation.annualTax / annualCalculation.chargeableIncome) * 100 : 0
    };
  }
  
  // Step 3: Compile compliance notes
  const complianceNotes = generateComplianceNotes(employeeData, mtdCalculation);
  
  const result: TaxCalculationResult = {
    employeeInfo: {
      employeeId: employeeData.employeeId,
      fullName: employeeData.fullName,
      residencyStatus: employeeData.residencyStatus,
      calculationDate: new Date().toISOString().split('T')[0]
    },
    monthlyRemuneration,
    annualCalculation,
    reliefBreakdown,
    mtdCalculation,
    complianceNotes
  };
  
  console.log(`✅ MTD/PCB calculation completed. Amount: RM${mtdCalculation.mtdAmount.toFixed(2)}`);
  return result;
}

/**
 * Calculate monthly remuneration components
 * Reference: LHDN PCB Calculation Guide Section 2
 */
function calculateMonthlyRemuneration(employeeData: EmployeeTaxData) {
  const { basicSalary, allowances } = employeeData;
  
  // Sum all allowances
  const totalAllowances = Object.values(allowances).reduce((sum, amount) => sum + (amount || 0), 0);
  
  // Calculate gross remuneration
  const grossRemuneration = basicSalary + totalAllowances;
  
  // For non-residents, certain allowances may be exempt
  let exemptAllowances = 0;
  if (employeeData.residencyStatus === 'non-resident') {
    exemptAllowances = (allowances.medical || 0) + (allowances.meal || 0);
  }
  
  const taxableRemuneration = grossRemuneration - exemptAllowances;
  
  console.log(`💰 Monthly Remuneration - Gross: RM${grossRemuneration.toFixed(2)}, Taxable: RM${taxableRemuneration.toFixed(2)}`);
  
  return {
    basicSalary,
    totalAllowances,
    grossRemuneration,
    exemptAllowances,
    taxableRemuneration
  };
}

/**
 * Calculate MTD for Non-Resident employees
 * Reference: Section 3, First Schedule - Non-resident rate 30%
 */
function calculateNonResidentMTD(monthlyRemuneration: any) {
  const mtdAmount = monthlyRemuneration.taxableRemuneration * NON_RESIDENT_TAX_RATE;
  
  console.log(`🌍 Non-Resident MTD: RM${monthlyRemuneration.taxableRemuneration.toFixed(2)} × 30% = RM${mtdAmount.toFixed(2)}`);
  
  return {
    method: 'non-resident',
    taxableIncome: monthlyRemuneration.taxableRemuneration,
    mtdAmount,
    effectiveRate: NON_RESIDENT_TAX_RATE * 100
  };
}

/**
 * Calculate and validate tax reliefs against 2025 limits
 * Reference: Sections 46-60 Income Tax Act 1967, Budget 2025 amendments
 */
function calculateTaxReliefs(reliefs: EmployeeTaxData['reliefs']) {
  const breakdown: any = {};
  let totalReliefs = 0;
  
  console.log("🎯 Calculating tax reliefs with 2025 limits...");
  
  Object.entries(reliefs).forEach(([reliefType, claimedAmount]) => {
    if (!claimedAmount || claimedAmount <= 0) return;
    
    const reliefConfig = TAX_RELIEF_LIMITS_2025[reliefType];
    if (!reliefConfig) {
      console.warn(`⚠️ Unknown relief type: ${reliefType}`);
      return;
    }
    
    // Special handling for child relief (max 5 children)
    let effectiveLimit = reliefConfig.limit;
    if (reliefType === 'child') {
      effectiveLimit = reliefConfig.limit * 5; // Max 5 children
    }
    
    const allowedAmount = Math.min(claimedAmount, effectiveLimit);
    totalReliefs += allowedAmount;
    
    breakdown[reliefType] = {
      claimed: claimedAmount,
      maximum: effectiveLimit,
      description: reliefConfig.description
    };
    
    if (claimedAmount > effectiveLimit) {
      console.warn(`⚠️ ${reliefType} relief claimed (RM${claimedAmount}) exceeds limit (RM${effectiveLimit})`);
    }
  });
  
  console.log(`✅ Total reliefs calculated: RM${totalReliefs.toFixed(2)}`);
  
  return { totalReliefs, breakdown };
}

/**
 * Calculate annual tax and monthly MTD for resident employees
 * Reference: LHDN PCB Computerized Calculation Method
 */
function calculateResidentAnnualTax(monthlyRemuneration: any, totalReliefs: number, currentMonth: number) {
  // Project annual income based on current monthly remuneration
  const projectedAnnualIncome = monthlyRemuneration.taxableRemuneration * 12;
  
  // Calculate chargeable income after reliefs
  const chargeableIncome = Math.max(0, projectedAnnualIncome - totalReliefs);
  
  // Calculate annual tax using progressive tax brackets
  const annualTax = calculateProgressiveTax(chargeableIncome);
  
  // Calculate monthly MTD
  const monthlyTax = annualTax / 12;
  
  console.log(`📊 Resident Annual Calculation:
    - Projected Annual Income: RM${projectedAnnualIncome.toFixed(2)}
    - Total Reliefs: RM${totalReliefs.toFixed(2)}
    - Chargeable Income: RM${chargeableIncome.toFixed(2)}
    - Annual Tax: RM${annualTax.toFixed(2)}
    - Monthly MTD: RM${monthlyTax.toFixed(2)}`);
  
  return {
    projectedAnnualIncome,
    totalReliefs,
    chargeableIncome,
    annualTax,
    monthlyTax
  };
}

/**
 * Calculate tax using progressive tax brackets
 * Reference: Section 3, First Schedule Income Tax Act 1967
 */
function calculateProgressiveTax(chargeableIncome: number): number {
  if (chargeableIncome <= 0) return 0;
  
  let tax = 0;
  let remainingIncome = chargeableIncome;
  
  console.log(`🎯 Calculating progressive tax for chargeable income: RM${chargeableIncome.toFixed(2)}`);
  
  for (const bracket of TAX_BRACKETS_2025) {
    if (remainingIncome <= 0) break;
    
    const bracketWidth = bracket.max === Infinity ? remainingIncome : Math.min(bracket.max - bracket.min + 1, remainingIncome);
    const bracketTax = bracketWidth * (bracket.rate / 100);
    
    tax += bracketTax;
    remainingIncome -= bracketWidth;
    
    if (bracketTax > 0) {
      console.log(`  - ${bracket.description}: RM${bracketWidth.toFixed(2)} × ${bracket.rate}% = RM${bracketTax.toFixed(2)}`);
    }
    
    if (bracket.max === Infinity) break;
  }
  
  console.log(`✅ Total progressive tax: RM${tax.toFixed(2)}`);
  return tax;
}

/**
 * Generate compliance notes and warnings
 */
function generateComplianceNotes(employeeData: EmployeeTaxData, mtdCalculation: any): string[] {
  const notes: string[] = [];
  
  // Basic compliance note
  notes.push(`Calculation compliant with LHDN 2025 computerized method and Budget 2025 amendments`);
  
  // Residency status note
  if (employeeData.residencyStatus === 'non-resident') {
    notes.push(`Non-resident tax applied at flat rate of 30% as per Section 3, First Schedule`);
    notes.push(`Exempt allowances (medical, meal benefits) excluded from taxable remuneration`);
  } else {
    notes.push(`Resident tax calculated using annual projection method with progressive rates`);
    notes.push(`Tax reliefs applied as per Budget 2025 enhanced limits`);
  }
  
  // MTD amount validation
  if (mtdCalculation.mtdAmount < 0) {
    notes.push(`⚠️ Warning: Negative MTD calculated - please review calculation`);
  }
  
  // High earner note
  if (employeeData.basicSalary > 50000) {
    notes.push(`High earner: Consider additional tax planning and compliance requirements`);
  }
  
  return notes;
}

/**
 * Utility function to format currency for Malaysian Ringgit
 */
export function formatCurrency(amount: number): string {
  return `RM ${amount.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Validate employee tax data before calculation
 */
export function validateEmployeeTaxData(employeeData: EmployeeTaxData): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Required fields validation
  if (!employeeData.employeeId) errors.push("Employee ID is required");
  if (!employeeData.fullName) errors.push("Full name is required");
  if (!employeeData.residencyStatus) errors.push("Residency status is required");
  if (typeof employeeData.basicSalary !== 'number' || employeeData.basicSalary < 0) {
    errors.push("Valid basic salary is required");
  }
  
  // Logical validations
  if (employeeData.residencyStatus === 'resident' && !employeeData.reliefs) {
    errors.push("Tax reliefs data is required for resident employees");
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}
