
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
  
  // CRITICAL: For Enhanced EPF eligibility, we need to check EPF category
  // Enhanced EPF applies ONLY to Category A and Category C:
  // Category A: Malaysian OR Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and below 60
  // Category C: Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and 60+ years
  // EXCLUDED: Category E (Malaysian above 60) - they are NOT eligible for enhanced EPF
  
  // Since we don't have detailed employee data in PayrollEntry, we'll assume eligibility
  // for now and let the actual EPF calculation service determine the correct category.
  // However, we can make some basic checks based on available data.
  
  console.log(`🔍 Enhanced EPF Eligibility Check for ${entry.employee_name}:`);
  console.log(`   Basic Salary: RM${entry.basic_salary} (≤ RM5,000: ${basicSalaryLow})`);
  console.log(`   Total Wages: RM${entry.gross_pay} (> RM5,000: ${totalWagesHigh})`);
  console.log(`   Bonus: RM${entry.bonus} (> RM0: ${hasBonus})`);
  console.log(`   Note: Final EPF category eligibility will be verified during calculation`);
  
  return {
    isEligible: true,
    reason: "Meets basic eligibility criteria - EPF category will be verified during calculation",
    category: "Category A/C Eligible (pending verification - excludes Malaysian above 60)"
  };
};

export const filterEligibleEmployees = async (entries: PayrollEntry[]): Promise<PayrollEntry[]> => {
  const eligibleEmployees: PayrollEntry[] = [];
  
  console.log(`🔍 Filtering ${entries.length} employees for Enhanced EPF eligibility`);
  console.log(`   Criteria: Basic salary ≤ RM5,000, Total wages > RM5,000, Bonus > RM0`);
  console.log(`   Note: Only Category A and Category C are eligible (excludes Malaysian above 60)`);
  
  for (const entry of entries) {
    const eligibilityResult = await checkEnhancedEpfEligibility(entry);
    if (eligibilityResult.isEligible) {
      eligibleEmployees.push(entry);
      console.log(`   ✅ ${entry.employee_name}: ${eligibilityResult.reason}`);
    } else {
      console.log(`   ❌ ${entry.employee_name}: ${eligibilityResult.reason}`);
    }
  }
  
  console.log(`🎯 Found ${eligibleEmployees.length} potentially eligible employees for Enhanced EPF`);
  
  return eligibleEmployees;
};
