
import { supabase } from "@/integrations/supabase/client";

export interface EISContributionData {
  salary_min: number;
  salary_max: number | null;
  employee_contribution: number;
  employer_contribution: number;
  total_contribution: number;
  contribution_type: string;
}

export class EISService {
  /**
   * Lookup EIS contribution from database table
   */
  static async lookupEISContribution(salary: number): Promise<EISContributionData | null> {
    try {
      console.log(`🔍 EIS table lookup for salary RM${salary}`);
      
      const { data, error } = await supabase
        .from('eis_rates')
        .select('*')
        .lte('salary_min', salary)
        .or(`salary_max.is.null,salary_max.gte.${salary}`)
        .order('salary_min', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error(`❌ EIS table lookup error:`, error);
        return null;
      }

      if (!data) {
        console.log(`⚠️ No EIS data found for salary RM${salary}`);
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
      console.error(`❌ EIS service error:`, error);
      return null;
    }
  }

  /**
   * Calculate EIS contribution using table lookup (applies to all ages)
   */
  static async calculateEISContribution(salary: number): Promise<{ employee: number; employer: number; total: number }> {
    console.log(`🔥 EIS Calculation Started:`);
    console.log(`   Salary: RM${salary}`);

    // EIS ceiling check - contribution applies to wages ≤ RM4,000
    if (salary > 4000) {
      const ceiledSalary = 4000;
      console.log(`⚠️ EIS: Salary RM${salary} exceeds ceiling, using RM${ceiledSalary} for calculation`);
      salary = ceiledSalary;
    }

    // Lookup from table
    const lookupResult = await this.lookupEISContribution(salary);
    
    if (lookupResult) {
      console.log(`✅ EIS Table Result:`);
      console.log(`   Employee: RM${lookupResult.employee_contribution.toFixed(2)}`);
      console.log(`   Employer: RM${lookupResult.employer_contribution.toFixed(2)}`);
      console.log(`   Total: RM${lookupResult.total_contribution.toFixed(2)}`);
      
      return {
        employee: lookupResult.employee_contribution,
        employer: lookupResult.employer_contribution,
        total: lookupResult.total_contribution
      };
    }

    // Fallback to percentage calculation if table lookup fails
    console.log(`⚠️ EIS table lookup failed, using fallback calculation`);
    const rate = 0.002; // 0.2%
    const employeeContribution = salary * rate;
    const employerContribution = salary * rate;
    
    console.log(`🔄 EIS Fallback: 0.2% each for employee and employer of RM${salary}`);
    return {
      employee: Math.round(employeeContribution * 100) / 100,
      employer: Math.round(employerContribution * 100) / 100,
      total: Math.round((employeeContribution + employerContribution) * 100) / 100
    };
  }
}
