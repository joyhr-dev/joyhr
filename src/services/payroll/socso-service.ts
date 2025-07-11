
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
   * Determines SOCSO category based on age
   * Category 1: Employees below 60 years old
   * Category 2: Employees 60 years and above
   */
  static getSOCSOCategoryTable(dateOfBirth: string): string {
    if (!dateOfBirth) {
      console.log('⚠️ No date of birth provided, defaulting to Category 1');
      return 'socso_category_1';
    }

    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    // Adjust age if birthday hasn't occurred this year
    const actualAge = monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate()) 
      ? age - 1 
      : age;

    console.log(`🎂 Employee age: ${actualAge}, using ${actualAge >= 60 ? 'Category 2' : 'Category 1'}`);
    
    return actualAge >= 60 ? 'socso_category_2' : 'socso_category_1';
  }

  /**
   * Lookup SOCSO contribution from database table using raw SQL
   */
  static async lookupSOCSOContribution(
    tableName: string, 
    salary: number
  ): Promise<SOCSOContributionData | null> {
    try {
      console.log(`🔍 SOCSO table lookup: ${tableName} for salary RM${salary}`);
      
      // Use raw SQL to query dynamic table names
      const { data, error } = await supabase.rpc('execute_sql', {
        query: `
          SELECT * FROM ${tableName}
          WHERE salary_min <= $1
          AND (salary_max IS NULL OR salary_max >= $1)
          ORDER BY salary_min DESC
          LIMIT 1
        `,
        params: [salary]
      });

      if (error) {
        console.error(`❌ SOCSO table lookup error for ${tableName}:`, error);
        // Fallback to direct table query
        return await this.fallbackSOCSOLookup(tableName, salary);
      }

      if (!data || data.length === 0) {
        console.log(`⚠️ No SOCSO data found in ${tableName} for salary RM${salary}`);
        return null;
      }

      const result = data[0];
      return {
        salary_min: Number(result.salary_min),
        salary_max: result.salary_max ? Number(result.salary_max) : null,
        employee_contribution: Number(result.employee_contribution),
        employer_contribution: Number(result.employer_contribution),
        total_contribution: Number(result.total_contribution),
        contribution_type: result.contribution_type
      };
    } catch (error) {
      console.error(`❌ SOCSO service error:`, error);
      return await this.fallbackSOCSOLookup(tableName, salary);
    }
  }

  /**
   * Fallback SOCSO lookup using hardcoded table queries
   */
  static async fallbackSOCSOLookup(
    tableName: string, 
    salary: number
  ): Promise<SOCSOContributionData | null> {
    try {
      let query;
      
      if (tableName === 'socso_category_1') {
        query = supabase.from('socso_category_1' as any);
      } else if (tableName === 'socso_category_2') {
        query = supabase.from('socso_category_2' as any);
      } else {
        console.error(`❌ Unknown SOCSO table: ${tableName}`);
        return null;
      }

      const { data, error } = await query
        .select('*')
        .lte('salary_min', salary)
        .or(`salary_max.is.null,salary_max.gte.${salary}`)
        .order('salary_min', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error(`❌ SOCSO fallback lookup error for ${tableName}:`, error);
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
      console.error(`❌ SOCSO fallback service error:`, error);
      return null;
    }
  }

  /**
   * Calculate SOCSO contribution using table lookup based on age
   */
  static async calculateSOCSOContribution(
    salary: number,
    dateOfBirth: string = ''
  ): Promise<{ employee: number; employer: number; total: number }> {
    console.log(`🔥 SOCSO Calculation Started:`);
    console.log(`   Salary: RM${salary}`);
    console.log(`   Date of Birth: ${dateOfBirth}`);

    // SOCSO ceiling check - no contribution for wages > RM4,000
    if (salary > 4000) {
      console.log(`❌ SOCSO: Salary RM${salary} exceeds ceiling of RM4,000, no contribution`);
      return { employee: 0, employer: 0, total: 0 };
    }

    // Get appropriate SOCSO table based on age
    const tableName = this.getSOCSOCategoryTable(dateOfBirth);

    // Lookup from table
    const lookupResult = await this.lookupSOCSOContribution(tableName, salary);
    
    if (lookupResult) {
      console.log(`✅ SOCSO Table Result:`);
      console.log(`   Employee: RM${lookupResult.employee_contribution.toFixed(2)}`);
      console.log(`   Employer: RM${lookupResult.employer_contribution.toFixed(2)}`);
      console.log(`   Total: RM${lookupResult.total_contribution.toFixed(2)}`);
      console.log(`   Table: ${tableName}`);
      
      return {
        employee: lookupResult.employee_contribution,
        employer: lookupResult.employer_contribution,
        total: lookupResult.total_contribution
      };
    }

    // Fallback to current calculation if table lookup fails
    console.log(`⚠️ SOCSO table lookup failed, using fallback calculation`);
    const { calculateSOCSO } = await import('@/utils/payroll/socso-calculations');
    const employeeContribution = calculateSOCSO(salary);
    
    return {
      employee: employeeContribution,
      employer: employeeContribution, // Assume same for fallback
      total: employeeContribution * 2
    };
  }
}
