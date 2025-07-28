
import { supabase } from "@/integrations/supabase/client";
import { EPFContributionData, EPFCategory, AgeGroup } from "@/types/payroll";

type EPFTableName = 'epf_a' | 'epf_b' | 'epf_c' | 'epf_d' | 'epf_e';

export class EPFTableService {
  static getTableName(category: EPFCategory, ageGroup: AgeGroup): EPFTableName | null {
    // New mapping based on updated categorization:
    // Category A: Malaysian OR Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and below 60
    // Category B: Non-Malaysians (registered from 1 Aug 1998) and below 60
    // Category C: Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and 60+ years
    // Category D: Non-Malaysians (registered from 1 Aug 1998) and 60+ years
    // Category E: Malaysians only and 60+ years
    
    if ((category === 'malaysian' || category === 'non_malaysian_pr' || category === 'non_malaysian_registered_before_1998') && ageGroup === 'below_60') {
      return 'epf_a'; // Category A
    } else if (category === 'non_malaysian_registered_after_1998' && ageGroup === 'below_60') {
      return 'epf_b'; // Category B
    } else if ((category === 'non_malaysian_pr' || category === 'non_malaysian_registered_before_1998') && ageGroup === 'above_60') {
      return 'epf_c'; // Category C
    } else if (category === 'non_malaysian_registered_after_1998' && ageGroup === 'above_60') {
      return 'epf_d'; // Category D
    } else if (category === 'malaysian' && ageGroup === 'above_60') {
      return 'epf_e'; // Category E
    }
    
    console.log(`No table available for ${category} ${ageGroup}, will use dynamic calculation`);
    return null;
  }

  static parseContributionValue(value: any): number {
    if (value === null || value === undefined) {
      return 0;
    }
    
    // If it's already a number, return it
    if (typeof value === 'number') {
      return value;
    }
    
    // Convert to string and clean it
    const stringValue = String(value).trim();
    
    // Handle empty strings
    if (!stringValue) {
      return 0;
    }
    
    // Remove currency symbols, commas, and other non-numeric characters except decimal points and minus signs
    const cleanedValue = stringValue.replace(/[^\d.-]/g, '');
    
    // Parse the cleaned value
    const parsed = parseFloat(cleanedValue);
    
    // Return 0 if parsing failed
    return isNaN(parsed) ? 0 : parsed;
  }

  static isInSalaryRange(salary: number, salaryMin: any, salaryMax: any): boolean {
    const minValue = this.parseContributionValue(salaryMin);
    
    // Handle salary max - could be null (for highest bracket), number, or string
    let maxValue: number;
    if (salaryMax === null || salaryMax === undefined) {
      maxValue = Infinity;
    } else {
      maxValue = this.parseContributionValue(salaryMax);
      // If parsing failed and it's not null, treat as infinity (highest bracket)
      if (maxValue === 0 && String(salaryMax).trim() !== '0') {
        maxValue = Infinity;
      }
    }
    
    return salary >= minValue && salary <= maxValue;
  }

  static async lookupEPFContribution(tableName: EPFTableName, salary: number): Promise<EPFContributionData | null> {
    try {
      console.log(`🔍 EPF Lookup: Searching ${tableName} for salary RM${salary}`);
      
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .order('salary_min', { ascending: true });
      
      if (error) {
        console.error('❌ Error fetching EPF data:', error);
        return null;
      }
      
      if (!data || data.length === 0) {
        console.error(`❌ No data found in table: ${tableName}`);
        return null;
      }
      
      console.log(`📊 Found ${data.length} salary brackets in ${tableName}`);
      
      // Find the appropriate salary range
      for (const [index, row] of data.entries()) {
        const salaryMin = row.salary_min;
        const salaryMax = row.salary_max;
        const employeeContrib = row.employee_contribution;
        const employerContrib = row.employer_contribution;
        const totalContrib = row.total_contribution;
        const contributionType = row.contribution_type || 'fixed';
        
        if (this.isInSalaryRange(salary, salaryMin, salaryMax)) {
          console.log(`✅ MATCH FOUND in bracket ${index + 1}:`);
          console.log(`   Salary Range: ${salaryMin} - ${salaryMax || 'unlimited'}`);
          console.log(`   Contribution Type: ${contributionType}`);
          
          let employeeAmount = 0;
          let employerAmount = 0;
          let totalAmount = 0;
          
          if (contributionType === 'percentage') {
            // Calculate based on percentage
            const employeeRate = this.parseContributionValue(employeeContrib) / 100;
            const employerRate = this.parseContributionValue(employerContrib) / 100;
            
            employeeAmount = salary * employeeRate;
            employerAmount = salary * employerRate;
            totalAmount = employeeAmount + employerAmount;
            
            // Special handling for Category E (Malaysian above 60) - round up total
            if (tableName === 'epf_e') {
              totalAmount = Math.ceil(totalAmount);
            }
            
            console.log(`💰 Percentage Calculation:`);
            console.log(`   Employee: ${employeeRate * 100}% of RM${salary} = RM${employeeAmount.toFixed(2)}`);
            console.log(`   Employer: ${employerRate * 100}% of RM${salary} = RM${employerAmount.toFixed(2)}`);
            console.log(`   Total: RM${totalAmount.toFixed(2)}${tableName === 'epf_e' ? ' (rounded up)' : ''}`);
            
          } else if (contributionType === 'mixed') {
            // Employee percentage, employer fixed amount
            const employeeRate = this.parseContributionValue(employeeContrib) / 100;
            const employerFixed = this.parseContributionValue(employerContrib);
            
            employeeAmount = salary * employeeRate;
            employerAmount = employerFixed;
            totalAmount = employeeAmount + employerAmount;
            
            console.log(`💰 Mixed Calculation:`);
            console.log(`   Employee: ${employeeRate * 100}% of RM${salary} = RM${employeeAmount.toFixed(2)}`);
            console.log(`   Employer: Fixed RM${employerAmount.toFixed(2)}`);
            console.log(`   Total: RM${totalAmount.toFixed(2)}`);
            
          } else {
            // Fixed amounts (legacy)
            employeeAmount = this.parseContributionValue(employeeContrib);
            employerAmount = this.parseContributionValue(employerContrib);
            totalAmount = this.parseContributionValue(totalContrib);
            
            console.log(`💰 Fixed Calculation:`);
            console.log(`   Employee: RM${employeeAmount.toFixed(2)}`);
            console.log(`   Employer: RM${employerAmount.toFixed(2)}`);
            console.log(`   Total: RM${totalAmount.toFixed(2)}`);
          }
          
          return {
            salary_range_min: Number(salaryMin) || 0,
            salary_range_max: salaryMax ? Number(salaryMax) : Infinity,
            employee_contribution: employeeAmount,
            employer_contribution: employerAmount,
            total_contribution: totalAmount,
            Salary_Min: String(salaryMin || '0'),
            Salary_Max: salaryMax ? String(salaryMax) : null,
            Employee_Contribution: String(employeeAmount),
            Employer_Contribution: String(employerAmount),
            Total_Contribution: String(totalAmount),
            contribution_type: contributionType
          };
        }
      }
      
      console.log(`❌ No matching salary range found for RM${salary} in ${tableName}`);
      return null;
    } catch (error) {
      console.error('❌ Error in lookupEPFContribution:', error);
      return null;
    }
  }
}
