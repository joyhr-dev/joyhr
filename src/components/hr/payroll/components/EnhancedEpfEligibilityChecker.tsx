
import { PayrollEntry } from "@/types/payroll";
import { EPFCategoryService } from "@/services/epf/epf-category-service";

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
  
  // For Enhanced EPF eligibility, we need to check EPF category
  // Enhanced EPF applies ONLY to Category A and Category C:
  // Category A: Malaysian OR Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and below 60
  // Category C: Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and 60+ years
  
  // Since we don't have detailed employee data in PayrollEntry, we'll assume eligibility
  // for now and let the actual EPF calculation service determine the correct category
  
  return {
    isEligible: true,
    reason: "Meets basic eligibility criteria - EPF category will be verified during calculation",
    category: "Category A/C Eligible (pending verification)"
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
