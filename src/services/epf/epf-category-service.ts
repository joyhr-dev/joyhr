import { supabase } from "@/integrations/supabase/client";
import { EPFCategory, AgeGroup } from "@/types/payroll";

export class EPFCategoryService {
  static determineEmployeeCategory(nationality: string, dateOfBirth: string, epfRegistrationDate?: string): { category: EPFCategory; ageGroup: AgeGroup; age: number } {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    
    // Calculate age more accurately
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    // Adjust age if birthday hasn't occurred this year
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age = age - 1;
    }
    
    const ageGroup: AgeGroup = age >= 60 ? 'above_60' : 'below_60';
    
    let category: EPFCategory;
    
    // Determine category based on nationality and EPF registration date
    const nationalityLower = nationality?.toLowerCase() || '';
    const cutoffDate = new Date('1998-08-01'); // 1 Aug 1998
    
    if (nationalityLower.includes('malaysian') || nationalityLower.includes('malaysia')) {
      // Malaysians
      if (ageGroup === 'below_60') {
        category = 'malaysian'; // Maps to Category A
      } else {
        category = 'malaysian'; // Maps to Category E (Malaysian above 60)
      }
    } else if (nationalityLower.includes('permanent resident') || nationalityLower.includes('pr')) {
      // Permanent Residents - always Category A or C
      category = 'non_malaysian_pr';
    } else {
      // Non-Malaysians - need to check registration date
      let registrationDate: Date | null = null;
      
      if (epfRegistrationDate) {
        registrationDate = new Date(epfRegistrationDate);
      }
      
      if (registrationDate && registrationDate < cutoffDate) {
        // Registered before 1 Aug 1998 - Category A or C
        category = 'non_malaysian_registered_before_1998';
      } else {
        // Registered from 1 Aug 1998 onwards - Category B or D
        category = 'non_malaysian_registered_after_1998';
      }
    }
    
    console.log(`Employee category determined: ${category}, Age: ${age}, Age Group: ${ageGroup}`);
    
    return { category, ageGroup, age };
  }

  static async getEmployeeEPFCategory(
    employeeId: string, 
    nationality: string, 
    dateOfBirth: string
  ): Promise<{ category: EPFCategory; ageGroup: AgeGroup; isOverride: boolean; age: number }> {
    try {
      // First check if there's a manual override for this employee
      const { data: employeeData, error } = await supabase
        .from('employees')
        .select('epf_category, epf_age_group, epf_category_override, epf_registration_date')
        .eq('id', employeeId)
        .single();

      if (error) {
        console.warn('Could not fetch employee EPF override data:', error);
      }

      // Calculate actual age and category from date of birth and registration date
      const autoCategory = this.determineEmployeeCategory(
        nationality, 
        dateOfBirth, 
        employeeData?.epf_registration_date
      );

      // If manual override is enabled and we have valid override data, use it
      if (employeeData?.epf_category_override && 
          employeeData.epf_category && 
          employeeData.epf_age_group) {
        console.log(`Using manual EPF override for employee ${employeeId}: ${employeeData.epf_category} ${employeeData.epf_age_group}`);
        return {
          category: employeeData.epf_category as EPFCategory,
          ageGroup: employeeData.epf_age_group as AgeGroup,
          isOverride: true,
          age: autoCategory.age // Still show actual age even with override
        };
      }

      // Otherwise, use automatic determination
      return {
        ...autoCategory,
        isOverride: false
      };
    } catch (error) {
      console.error('Error getting employee EPF category:', error);
      // Fallback to automatic determination
      const autoCategory = this.determineEmployeeCategory(nationality, dateOfBirth);
      return {
        ...autoCategory,
        isOverride: false
      };
    }
  }
}
