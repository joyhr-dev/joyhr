
import { PayrollEntry } from "@/types/payroll";
import { supabase } from "@/integrations/supabase/client";

export interface EnhancedEPFEligibilityCheck {
  isEligible: boolean;
  reason: string;
  epfCategory?: string;
  ageGroup?: string;
  age?: number;
}

export const checkEnhancedEPFEligibilityWithEmployeeData = async (
  entry: PayrollEntry
): Promise<EnhancedEPFEligibilityCheck> => {
  // Basic eligibility checks
  const hasBonus = entry.bonus > 0;
  const basicSalaryLow = entry.basic_salary <= 5000;
  const totalWagesHigh = entry.gross_pay > 5000;
  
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

  try {
    // Fetch employee data to determine EPF category
    const { data: employee, error } = await supabase
      .from('employees')
      .select('nationality, date_of_birth, epf_category, epf_age_group, epf_category_override')
      .eq('id', entry.employee_id)
      .single();

    if (error || !employee) {
      console.error('Could not fetch employee data for Enhanced EPF check:', error);
      return {
        isEligible: false,
        reason: "Could not verify employee EPF category"
      };
    }

    // Calculate age if date_of_birth is available
    let age = 0;
    let ageGroup = 'below_60';
    
    if (employee.date_of_birth) {
      const today = new Date();
      const birthDate = new Date(employee.date_of_birth);
      age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age = age - 1;
      }
      
      ageGroup = age >= 60 ? 'above_60' : 'below_60';
    }

    // Determine EPF category
    let epfCategory = 'unknown';
    const nationality = employee.nationality?.toLowerCase() || '';
    
    if (nationality.includes('malaysian') || nationality.includes('malaysia')) {
      epfCategory = 'malaysian';
    } else if (nationality.includes('permanent resident') || nationality.includes('pr')) {
      epfCategory = 'non_malaysian_pr';
    } else {
      // Would need EPF registration date to determine properly
      epfCategory = 'non_malaysian_registered_after_1998'; // Default assumption
    }

    // Use manual override if set
    if (employee.epf_category_override && employee.epf_category && employee.epf_age_group) {
      epfCategory = employee.epf_category;
      ageGroup = employee.epf_age_group;
    }

    console.log(`🔍 Enhanced EPF Category Check for ${entry.employee_name}:`);
    console.log(`   EPF Category: ${epfCategory}`);
    console.log(`   Age Group: ${ageGroup}`);
    console.log(`   Age: ${age} years`);

    // Enhanced EPF eligibility - ONLY Category A and Category C
    // Category A: Malaysian OR Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and below 60
    // Category C: Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and 60+ years
    // EXCLUDED: Category E (Malaysian above 60) - they are NOT eligible for enhanced EPF
    
    const isCategoryA = (epfCategory === 'malaysian' || epfCategory === 'non_malaysian_pr' || epfCategory === 'non_malaysian_registered_before_1998') && ageGroup === 'below_60';
    const isCategoryC = (epfCategory === 'non_malaysian_pr' || epfCategory === 'non_malaysian_registered_before_1998') && ageGroup === 'above_60';
    const isMalaysianAbove60 = epfCategory === 'malaysian' && ageGroup === 'above_60';
    
    if (isMalaysianAbove60) {
      return {
        isEligible: false,
        reason: "Malaysian employees above 60 (Category E) are NOT eligible for Enhanced EPF",
        epfCategory,
        ageGroup,
        age
      };
    }
    
    if (isCategoryA || isCategoryC) {
      return {
        isEligible: true,
        reason: `Eligible for Enhanced EPF (${isCategoryA ? 'Category A' : 'Category C'})`,
        epfCategory,
        ageGroup,
        age
      };
    }

    return {
      isEligible: false,
      reason: `EPF Category ${epfCategory} ${ageGroup} is not eligible for Enhanced EPF`,
      epfCategory,
      ageGroup,
      age
    };

  } catch (error) {
    console.error('Error checking Enhanced EPF eligibility:', error);
    return {
      isEligible: false,
      reason: "Error verifying EPF category eligibility"
    };
  }
};
