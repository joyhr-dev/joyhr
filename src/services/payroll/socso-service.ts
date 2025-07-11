
import { supabase } from "@/integrations/supabase/client";

export interface SOCSOContributionData {
  salary_min: number;
  salary_max: number | null;
  employee_contribution: number;
  employer_contribution: number;
  total_contribution: number;
  contribution_type: string;
}

export class SOCSOService {
  /**
   * Determines SOCSO category based on EPF category
   * Category 1: EPF categories A, B, C, D (most employees)
   * Category 2: EPF category E (Malaysian above 60)
   */
  static getSOCSOCategoryTable(epfCategory: string, ageGroup: string): string | null {
    // Category 2: Malaysian above 60 (EPF Category E)
    if (epfCategory === 'malaysian' && ageGroup === 'above_60') {
      return 'socso_category_2';
    }
    
    // Category 1: All other combinations (EPF Categories A, B, C, D)
    return 'socso_category_1';
  }

  /**
   * Lookup SOCSO contribution from database table
   */
  static async lookupSOCSOContribution(
    tableName: string, 
    salary: number
  ): Promise<SOCSOContributionData | null> {
    try {
      console.log(`🔍 SOCSO table lookup: ${tableName} for salary RM${salary}`);
      
      // Query the specific SOCSO table directly
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .lte('salary_min', salary)
        .or(`salary_max.is.null,salary_max.gte.${salary}`)
        .order('salary_min', { ascending: false })
        .limit(1)
        .single();

      if (error) {
        console.error(`❌ SOCSO table lookup error for ${tableName}:`, error);
        return null;
      }

      if (!data) {
        console.log(`⚠️ No SOCSO data found in ${tableName} for salary RM${salary}`);
        return null;
      }

      return {
        salary_min: Number(data.salary_min),
        salary_max: data.salary_max ? Number(data.salary_max) : null,
        employee_contribution: Number(data.employee_contribution),
        employer_contribution: Number(data.employer_contribution),
        total_contribution: Number(data.total_contribution),
        contribution_type: data.contribution_type
      };
    } catch (error) {
      console.error(`❌ SOCSO service error:`, error);
      return null;
    }
  }

  /**
   * Calculate SOCSO contribution using table lookup
   */
  static async calculateSOCSOContribution(
    salary: number,
    epfCategory: string = 'malaysian',
    ageGroup: string = 'below_60'
  ): Promise<number> {
    console.log(`🔥 SOCSO Calculation Started:`);
    console.log(`   Salary: RM${salary}`);
    console.log(`   EPF Category: ${epfCategory}`);
    console.log(`   Age Group: ${ageGroup}`);

    // SOCSO ceiling check - no contribution for wages > RM4,000
    if (salary > 4000) {
      console.log(`❌ SOCSO: Salary RM${salary} exceeds ceiling of RM4,000, no contribution`);
      return 0;
    }

    // Get appropriate SOCSO table
    const tableName = this.getSOCSOCategoryTable(epfCategory, ageGroup);
    
    if (!tableName) {
      console.log(`⚠️ No SOCSO table available for ${epfCategory} ${ageGroup}`);
      return 0;
    }

    // Lookup from table
    const lookupResult = await this.lookupSOCSOContribution(tableName, salary);
    
    if (lookupResult) {
      console.log(`✅ SOCSO Table Result:`);
      console.log(`   Employee: RM${lookupResult.employee_contribution.toFixed(2)}`);
      console.log(`   Employer: RM${lookupResult.employer_contribution.toFixed(2)}`);
      console.log(`   Total: RM${lookupResult.total_contribution.toFixed(2)}`);
      console.log(`   Table: ${tableName}`);
      
      // For payroll deduction, we return the employee contribution
      return lookupResult.employee_contribution;
    }

    // Fallback to current calculation if table lookup fails
    console.log(`⚠️ SOCSO table lookup failed, using fallback calculation`);
    const { calculateSOCSO } = await import('@/utils/payroll/socso-calculations');
    return calculateSOCSO(salary);
  }
}
