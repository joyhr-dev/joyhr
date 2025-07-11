
import { PayrollEntry } from "@/types/payroll";

export interface EligibilityResult {
  isEligible: boolean;
  reason: string;
  category?: string;
}

export const checkEnhancedEpfEligibility = async (entry: PayrollEntry): Promise<EligibilityResult> => {
  const hasBonus = entry.bonus > 0;
  const basicSalaryLow = entry.basic_salary <= 5000;
  const totalWagesHigh = entry.gross_pay > 5000;
  
  // Basic eligibility checks
  if (!hasBonus) {
    return {
      isEligible: false,
      reason: "No bonus payment"
    };
  }
  
  if (!basicSalaryLow) {
    return {
      isEligible: false,
      reason: "Basic salary exceeds RM5,000"
    };
  }
  
  if (!totalWagesHigh) {
    return {
      isEligible: false,
      reason: "Total wages do not exceed RM5,000"
    };
  }
  
  // For now, assume all employees who meet basic criteria are potentially eligible
  // In a real implementation, you would check the actual EPF category here
  return {
    isEligible: true,
    reason: "Meets basic eligibility criteria",
    category: "Category A/C Eligible"
  };
};

export const filterEligibleEmployees = async (entries: PayrollEntry[]): Promise<PayrollEntry[]> => {
  const eligibleEmployees: PayrollEntry[] = [];
  
  for (const entry of entries) {
    const eligibilityResult = await checkEnhancedEpfEligibility(entry);
    if (eligibilityResult.isEligible) {
      eligibleEmployees.push(entry);
    }
  }
  
  return eligibleEmployees;
};
