
import { PayrollEntry } from "@/types/payroll";
import { EPFCategoryService } from "@/services/epf/epf-category-service";

export interface EligibilityResult {
  isEligible: boolean;
  reason: string;
  category?: string;
  actualCategory?: string;
  actualAgeGroup?: string;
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
  
  // CRITICAL: Check actual EPF category from employee data
  // We need to determine the employee's actual EPF category to verify eligibility
  try {
    // Try to get EPF category information - this would require employee data
    // For now, we'll use a simplified approach based on available data
    
    // Since we don't have direct access to employee nationality and date of birth in PayrollEntry,
    // we need to make this determination based on the employee_id
    // This is a limitation that should be addressed by including more employee data in PayrollEntry
    
    console.log(`🔍 Enhanced EPF Eligibility Check for ${entry.employee_name}:`);
    console.log(`   Basic Salary: RM${entry.basic_salary} (≤ RM5,000: ${basicSalaryLow})`);
    console.log(`   Total Wages: RM${entry.gross_pay} (> RM5,000: ${totalWagesHigh})`);
    console.log(`   Bonus: RM${entry.bonus} (> RM0: ${hasBonus})`);
    console.log(`   ⚠️ Cannot determine actual EPF category without employee details`);
    console.log(`   ⚠️ Enhanced EPF applies ONLY to Category A and C (NOT Malaysian above 60)`);
    
    // Since we can't determine the exact category without employee data,
    // we'll flag this as potentially eligible but note the limitation
    return {
      isEligible: false, // Changed to false by default since we can't verify category
      reason: "Cannot verify EPF category eligibility - Enhanced EPF requires Category A or C only (excludes Malaysian above 60)",
      category: "Unknown - requires employee details verification"
    };
    
  } catch (error) {
    console.error('Error checking EPF category:', error);
    return {
      isEligible: false,
      reason: "Error determining EPF category eligibility"
    };
  }
};

export const filterEligibleEmployees = async (entries: PayrollEntry[]): Promise<PayrollEntry[]> => {
  const eligibleEmployees: PayrollEntry[] = [];
  
  console.log(`🔍 Filtering ${entries.length} employees for Enhanced EPF eligibility`);
  console.log(`   Criteria: Basic salary ≤ RM5,000, Total wages > RM5,000, Bonus > RM0`);
  console.log(`   Category Requirement: Only Category A and Category C (excludes Malaysian above 60)`);
  
  for (const entry of entries) {
    const eligibilityResult = await checkEnhancedEpfEligibility(entry);
    if (eligibilityResult.isEligible) {
      eligibleEmployees.push(entry);
      console.log(`   ✅ ${entry.employee_name}: ${eligibilityResult.reason}`);
    } else {
      console.log(`   ❌ ${entry.employee_name}: ${eligibilityResult.reason}`);
    }
  }
  
  console.log(`🎯 Found ${eligibleEmployees.length} eligible employees for Enhanced EPF`);
  
  return eligibleEmployees;
};
