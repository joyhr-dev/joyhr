
import { supabase } from "@/integrations/supabase/client";
import { EPFContributionData, EPFCalculationResult, EPFCategory, AgeGroup } from "@/types/payroll";

export class EPFCalculationService {
  
  static determineEmployeeCategory(nationality: string, dateOfBirth: string): { category: EPFCategory; ageGroup: AgeGroup } {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    // Adjust age if birthday hasn't occurred this year
    const actualAge = monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate()) ? age - 1 : age;
    
    const ageGroup: AgeGroup = actualAge >= 60 ? 'above_60' : 'below_60';
    
    let category: EPFCategory;
    
    // Determine category based on nationality
    if (nationality?.toLowerCase().includes('malaysian') || nationality?.toLowerCase().includes('malaysia')) {
      category = 'malaysian';
    } else if (nationality?.toLowerCase().includes('permanent resident') || nationality?.toLowerCase().includes('pr')) {
      category = 'non_malaysian_pr';
    } else {
      // For non-Malaysian, we'll default to the general non-Malaysian category
      // In a real implementation, you'd need additional data to determine registration date
      category = 'non_malaysian';
    }
    
    console.log(`Employee category determined: ${category}, Age: ${actualAge}, Age Group: ${ageGroup}`);
    
    return { category, ageGroup };
  }
  
  static getTableName(category: EPFCategory, ageGroup: AgeGroup): string {
    if (category === 'malaysian' && ageGroup === 'below_60') {
      return 'Section A_epf_malaysian_below60';
    } else if (category === 'non_malaysian' && ageGroup === 'below_60') {
      return 'Section B_epf_nonmalaysian_below60';
    } else if (category === 'non_malaysian_pr' && ageGroup === 'above_60') {
      return 'Section C_epf_nonmalaysianPR_above60';
    } else if (category === 'non_malaysian' && ageGroup === 'above_60') {
      return 'Section D_epf_nonmalaysian_above60';
    } else if (category === 'malaysian' && ageGroup === 'above_60') {
      return 'Section E_epf_malaysian_above60';
    }
    
    // Default fallback
    return 'Section A_epf_malaysian_below60';
  }
  
  static async lookupFixedContribution(tableName: string, salary: number): Promise<EPFContributionData | null> {
    try {
      console.log(`Looking up EPF contribution in table: ${tableName} for salary: RM${salary}`);
      
      // Use raw SQL query to handle dynamic table names
      const { data, error } = await supabase.rpc('execute_sql', {
        query: `SELECT * FROM "${tableName}" ORDER BY "Salary_Max" ASC NULLS LAST`
      });
      
      if (error) {
        console.error('Error fetching EPF data:', error);
        
        // Fallback to specific table queries based on table name
        let fallbackData;
        switch (tableName) {
          case 'Section A_epf_malaysian_below60':
            const { data: dataA } = await supabase.from('Section A_epf_malaysian_below60').select('*').order('Salary_Max', { ascending: true });
            fallbackData = dataA;
            break;
          case 'Section B_epf_nonmalaysian_below60':
            const { data: dataB } = await supabase.from('Section B_epf_nonmalaysian_below60').select('*').order('Salary_Max', { ascending: true });
            fallbackData = dataB;
            break;
          case 'Section C_epf_nonmalaysianPR_above60':
            const { data: dataC } = await supabase.from('Section C_epf_nonmalaysianPR_above60').select('*').order('Salary_Max', { ascending: true });
            fallbackData = dataC;
            break;
          case 'Section D_epf_nonmalaysian_above60':
            const { data: dataD } = await supabase.from('Section D_epf_nonmalaysian_above60').select('*').order('Salary_Max', { ascending: true });
            fallbackData = dataD;
            break;
          case 'Section E_epf_malaysian_above60':
            const { data: dataE } = await supabase.from('Section E_epf_malaysian_above60').select('*').order('Salary_Max', { ascending: true });
            fallbackData = dataE;
            break;
          default:
            const { data: defaultData } = await supabase.from('Section A_epf_malaysian_below60').select('*').order('Salary_Max', { ascending: true });
            fallbackData = defaultData;
        }
        
        if (!fallbackData) {
          return null;
        }
        
        // Find the appropriate salary range
        for (const row of fallbackData) {
          const salaryMin = parseFloat(row.Salary_Min?.toString().replace(/[^\d.-]/g, '') || '0');
          const salaryMax = row.Salary_Max === null ? Infinity : parseFloat(row.Salary_Max?.toString().replace(/[^\d.-]/g, '') || '0');
          
          if (salary >= salaryMin && salary <= salaryMax) {
            console.log(`Found matching salary range: ${salaryMin} - ${salaryMax}`);
            return {
              Salary_Min: row.Salary_Min?.toString() || '0',
              Salary_Max: row.Salary_Max,
              Employee_Contribution: row.Employee_Contribution?.toString() || '0',
              Employer_Contribution: row.Employer_Contribution?.toString() || '0',
              Total_Contribution: row.Total_Contribution?.toString() || '0'
            };
          }
        }
        
        return null;
      }
      
      if (!data || data.length === 0) {
        console.error(`No data found in table: ${tableName}`);
        return null;
      }
      
      // Find the appropriate salary range
      for (const row of data) {
        const salaryMin = parseFloat(row.Salary_Min?.toString().replace(/[^\d.-]/g, '') || '0');
        const salaryMax = row.Salary_Max === null ? Infinity : parseFloat(row.Salary_Max?.toString().replace(/[^\d.-]/g, '') || '0');
        
        if (salary >= salaryMin && salary <= salaryMax) {
          console.log(`Found matching salary range: ${salaryMin} - ${salaryMax}`);
          return row as EPFContributionData;
        }
      }
      
      console.log(`No matching salary range found for RM${salary} in ${tableName}`);
      return null;
    } catch (error) {
      console.error('Error in lookupFixedContribution:', error);
      return null;
    }
  }
  
  static calculateDynamicContribution(category: EPFCategory, ageGroup: AgeGroup, salary: number): EPFCalculationResult {
    let employeeRate = 0;
    let employerRate = 0;
    let employerFixed = 0;
    
    console.log(`Calculating dynamic EPF for category: ${category}, age group: ${ageGroup}, salary: RM${salary}`);
    
    if (category === 'malaysian' && ageGroup === 'below_60') {
      // Section A: Malaysian below 60
      employeeRate = 0.11; // 11%
      employerRate = 0.12; // 12%
    } else if (category === 'non_malaysian' && ageGroup === 'below_60') {
      // Section B: Non-Malaysian below 60
      employeeRate = 0.11; // 11%
      employerFixed = 5.00; // Fixed RM5.00
    } else if (category === 'non_malaysian_pr' && ageGroup === 'above_60') {
      // Section C: Non-Malaysian PR above 60
      employeeRate = 0.055; // 5.5%
      employerRate = 0.06; // 6%
    } else if (category === 'non_malaysian' && ageGroup === 'above_60') {
      // Section D: Non-Malaysian above 60
      employeeRate = 0.055; // 5.5%
      employerFixed = 5.00; // Fixed RM5.00
    } else if (category === 'malaysian' && ageGroup === 'above_60') {
      // Section E: Malaysian above 60
      employeeRate = 0; // 0%
      employerRate = 0.04; // 4%
    }
    
    const employeeContribution = salary * employeeRate;
    const employerContribution = employerFixed > 0 ? employerFixed : salary * employerRate;
    const totalContribution = Math.ceil(employeeContribution + employerContribution);
    
    console.log(`Dynamic EPF calculation:
      Employee: ${employeeRate * 100}% of RM${salary} = RM${employeeContribution.toFixed(2)}
      Employer: ${employerFixed > 0 ? `Fixed RM${employerFixed}` : `${employerRate * 100}% of RM${salary}`} = RM${employerContribution.toFixed(2)}
      Total: RM${totalContribution} (rounded up)`);
    
    return {
      employerContribution,
      employeeContribution,
      totalContribution,
      category,
      ageGroup
    };
  }
  
  static async calculateEPFContribution(
    salary: number,
    nationality: string,
    dateOfBirth: string,
    useEnhancedEpfForBonus: boolean = false
  ): Promise<EPFCalculationResult> {
    
    // Handle enhanced EPF bonus calculation first
    if (useEnhancedEpfForBonus) {
      const enhancedContribution = Math.ceil(salary * 0.13); // 13% rounded up
      console.log(`Enhanced EPF (13%): RM${enhancedContribution}`);
      
      return {
        employerContribution: enhancedContribution,
        employeeContribution: 0, // Enhanced EPF is employer contribution only
        totalContribution: enhancedContribution,
        category: 'malaysian', // Default for enhanced
        ageGroup: 'below_60'
      };
    }
    
    const { category, ageGroup } = this.determineEmployeeCategory(nationality, dateOfBirth);
    
    // Check if salary is RM20,000 or below for fixed lookup
    if (salary <= 20000) {
      const tableName = this.getTableName(category, ageGroup);
      const fixedData = await this.lookupFixedContribution(tableName, salary);
      
      if (fixedData) {
        const employeeContribution = parseFloat(fixedData.Employee_Contribution?.toString().replace(/[^\d.-]/g, '') || '0');
        const employerContribution = parseFloat(fixedData.Employer_Contribution?.toString().replace(/[^\d.-]/g, '') || '0');
        const totalContribution = parseFloat(fixedData.Total_Contribution?.toString().replace(/[^\d.-]/g, '') || '0');
        
        console.log(`Fixed EPF lookup result:
          Employee: RM${employeeContribution.toFixed(2)}
          Employer: RM${employerContribution.toFixed(2)}
          Total: RM${totalContribution.toFixed(2)}`);
        
        return {
          employerContribution,
          employeeContribution,
          totalContribution,
          category,
          ageGroup
        };
      }
    }
    
    // Use dynamic calculation for salaries above RM20,000 or if fixed lookup fails
    return this.calculateDynamicContribution(category, ageGroup, salary);
  }
}
