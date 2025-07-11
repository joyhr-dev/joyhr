
import { supabase } from "@/integrations/supabase/client";
import { EPFContributionData, EPFCalculationResult, EPFCategory, AgeGroup } from "@/types/payroll";

type EPFTableName = 'epf_a' | 'epf_b' | 'epf_c' | 'epf_d' | 'epf_e';

export class EPFCalculationService {
  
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
            Salary_Min: String(salaryMin || '0'),
            Salary_Max: salaryMax,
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

  // Keep the dynamic calculation as fallback only
  static calculateDynamicContribution(category: EPFCategory, ageGroup: AgeGroup, salary: number): EPFCalculationResult {
    let employeeRate = 0;
    let employerRate = 0;
    let employerFixed = 0;
    
    console.log(`🧮 Fallback Dynamic EPF calculation for: ${category} ${ageGroup}, salary: RM${salary}`);
    
    // Updated logic based on new categorization
    if ((category === 'malaysian' || category === 'non_malaysian_pr' || category === 'non_malaysian_registered_before_1998') && ageGroup === 'below_60') {
      // Category A: Malaysian OR Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and below 60
      employeeRate = 0.11; // 11%
      employerRate = 0.12; // 12%
    } else if (category === 'non_malaysian_registered_after_1998' && ageGroup === 'below_60') {
      // Category B: Non-Malaysians (registered from 1 Aug 1998) and below 60
      employeeRate = 0.11; // 11%
      employerFixed = 5.00; // Fixed RM5.00
    } else if ((category === 'non_malaysian_pr' || category === 'non_malaysian_registered_before_1998') && ageGroup === 'above_60') {
      // Category C: Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and 60+ years
      employeeRate = 0.055; // 5.5%
      employerRate = 0.06; // 6%
    } else if (category === 'non_malaysian_registered_after_1998' && ageGroup === 'above_60') {
      // Category D: Non-Malaysians (registered from 1 Aug 1998) and 60+ years
      employeeRate = 0.055; // 5.5%
      employerFixed = 5.00; // Fixed RM5.00
    } else if (category === 'malaysian' && ageGroup === 'above_60') {
      // Category E: Malaysians only and 60+ years
      employeeRate = 0; // 0%
      employerRate = 0.04; // 4%
    }
    
    const employeeContribution = salary * employeeRate;
    const employerContribution = employerFixed > 0 ? employerFixed : salary * employerRate;
    
    // For Malaysian above 60, round total contribution up to next ringgit
    let totalContribution;
    if (category === 'malaysian' && ageGroup === 'above_60') {
      totalContribution = Math.ceil(employeeContribution + employerContribution);
    } else {
      totalContribution = employeeContribution + employerContribution;
    }
    
    console.log(`🧮 Fallback calculation result:
      Employee: ${employeeRate * 100}% of RM${salary} = RM${employeeContribution.toFixed(2)}
      Employer: ${employerFixed > 0 ? `Fixed RM${employerFixed}` : `${employerRate * 100}% of RM${salary}`} = RM${employerContribution.toFixed(2)}
      Total: RM${totalContribution}${category === 'malaysian' && ageGroup === 'above_60' ? ' (rounded up)' : ''}`);
    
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
    useEnhancedEpfForBonus: boolean = false,
    employeeId?: string,
    basicSalary?: number
  ): Promise<EPFCalculationResult & { age?: number; breakdown?: any }> {
    
    console.log(`🚀 EPF Calculation Started:`);
    console.log(`   Salary: RM${salary}`);
    console.log(`   Basic Salary: RM${basicSalary || 0}`);
    console.log(`   Nationality: ${nationality}`);
    console.log(`   Date of Birth: ${dateOfBirth}`);
    console.log(`   Enhanced EPF: ${useEnhancedEpfForBonus}`);
    console.log(`   Employee ID: ${employeeId}`);
    
    // Get EPF category with override support
    let category: EPFCategory;
    let ageGroup: AgeGroup;
    let isOverride = false;
    let age = 0;

    if (employeeId) {
      const epfCategoryData = await this.getEmployeeEPFCategory(employeeId, nationality, dateOfBirth);
      category = epfCategoryData.category;
      ageGroup = epfCategoryData.ageGroup;
      isOverride = epfCategoryData.isOverride;
      age = epfCategoryData.age;
      
      if (isOverride) {
        console.log(`🔧 Using manual EPF override: ${category} ${ageGroup}`);
      }
    } else {
      const autoCategory = this.determineEmployeeCategory(nationality, dateOfBirth);
      category = autoCategory.category;
      ageGroup = autoCategory.ageGroup;
      age = autoCategory.age;
    }
    
    console.log(`📋 Final EPF Category: ${category} ${ageGroup}${isOverride ? ' (manual override)' : ' (auto-determined)'}`);
    console.log(`👤 Employee Age: ${age} years`);
    
    // Handle enhanced EPF bonus calculation - ONLY for Category A and Category C
    if (useEnhancedEpfForBonus && basicSalary && basicSalary <= 5000 && salary > 5000) {
      // Check if employee is eligible for enhanced EPF (Category A or Category C only)
      const isEligibleForEnhancedEpf = 
        ((category === 'malaysian' || category === 'non_malaysian_pr' || category === 'non_malaysian_registered_before_1998') && ageGroup === 'below_60') || // Category A
        ((category === 'non_malaysian_pr' || category === 'non_malaysian_registered_before_1998') && ageGroup === 'above_60'); // Category C
      
      if (!isEligibleForEnhancedEpf) {
        console.log(`❌ Employee is ${category} ${ageGroup} - NOT eligible for enhanced EPF (only Category A and C are eligible)`);
        // Fall through to normal calculation
      } else {
        console.log(`✨ Enhanced EPF Calculation for ${category} ${ageGroup}:`);
        console.log(`   Basic Salary: RM${basicSalary} (≤ RM5,000) ✓`);
        console.log(`   Total Monthly Wages: RM${salary} (> RM5,000) ✓`);
        console.log(`   Category: ${category} ${ageGroup} (eligible for enhanced EPF) ✓`);
        
        // For enhanced EPF: Employee contribution based on monthly wages table, Employer 13%
        let employeeContribution = 0;
        
        // Get employee contribution from table based on total monthly wages
        if (employeeId) {
          const tableName = this.getTableName(category, ageGroup);
          
          if (tableName) {
            const lookupData = await this.lookupEPFContribution(tableName, salary);
            
            if (lookupData) {
              employeeContribution = this.parseContributionValue(lookupData.Employee_Contribution);
              console.log(`   Employee Contribution (from table): RM${employeeContribution.toFixed(2)}`);
            } else {
              // Fallback to 11% calculation if table lookup fails
              employeeContribution = Math.min(salary, 5000) * 0.11;
              console.log(`   Employee Contribution (fallback 11%): RM${employeeContribution.toFixed(2)}`);
            }
          } else {
            // Fallback calculation if no table available
            employeeContribution = Math.min(salary, 5000) * 0.11;
            console.log(`   Employee Contribution (no table, fallback): RM${employeeContribution.toFixed(2)}`);
          }
        } else {
          // Fallback calculation
          employeeContribution = Math.min(salary, 5000) * 0.11;
          console.log(`   Employee Contribution (fallback): RM${employeeContribution.toFixed(2)}`);
        }
        
        const enhancedEmployerContribution = Math.ceil(salary * 0.13); // 13% rounded up
        const totalContribution = employeeContribution + enhancedEmployerContribution;
        
        console.log(`   Employer Contribution (13%): RM${enhancedEmployerContribution.toFixed(2)}`);
        console.log(`   Total Enhanced EPF: RM${totalContribution.toFixed(2)}`);
        
        return {
          employerContribution: enhancedEmployerContribution,
          employeeContribution,
          totalContribution,
          category,
          ageGroup,
          breakdown: {
            type: 'enhanced',
            employeeRate: 'Table-based',
            employerRate: '13%',
            basicSalary,
            totalWages: salary,
            employeeCalculation: `Table lookup for RM${salary}`,
            employerCalculation: `13% of RM${salary} = RM${enhancedEmployerContribution.toFixed(2)}`,
            eligibilityNote: `Enhanced EPF applies to Category A and Category C only`
          }
        };
      }
    }

    // Try table lookup first for all categories
    const tableName = this.getTableName(category, ageGroup);
    
    if (tableName) {
      console.log(`📊 Using table lookup: ${tableName}`);
      
      const lookupData = await this.lookupEPFContribution(tableName, salary);
      
      if (lookupData) {
        const employeeContribution = this.parseContributionValue(lookupData.Employee_Contribution);
        const employerContribution = this.parseContributionValue(lookupData.Employer_Contribution);
        const totalContribution = this.parseContributionValue(lookupData.Total_Contribution);
        
        console.log(`✅ Table EPF lookup result${isOverride ? ' (manual override)' : ''}:`);
        console.log(`   Employee: RM${employeeContribution.toFixed(2)}`);
        console.log(`   Employer: RM${employerContribution.toFixed(2)}`);
        console.log(`   Total: RM${totalContribution.toFixed(2)}`);
        
        return {
          employerContribution,
          employeeContribution,
          totalContribution,
          category,
          ageGroup,
          age,
          breakdown: {
            type: lookupData.contribution_type || 'table',
            salaryRange: `${lookupData.Salary_Min} - ${lookupData.Salary_Max || 'unlimited'}`,
            employeeCalculation: lookupData.contribution_type === 'percentage' ? 
              `${(employeeContribution / salary * 100).toFixed(1)}% of RM${salary} = RM${employeeContribution.toFixed(2)}` :
              `Table lookup: RM${employeeContribution.toFixed(2)}`,
            employerCalculation: lookupData.contribution_type === 'percentage' ? 
              `${(employerContribution / salary * 100).toFixed(1)}% of RM${salary} = RM${employerContribution.toFixed(2)}` :
              lookupData.contribution_type === 'mixed' ? 
                `Fixed RM${employerContribution.toFixed(2)}` :
                `Table lookup: RM${employerContribution.toFixed(2)}`,
            totalCalculation: category === 'malaysian' && ageGroup === 'above_60' && lookupData.contribution_type === 'percentage' ? 
              `Total rounded up to next ringgit: RM${totalContribution}` :
              `Total: RM${totalContribution.toFixed(2)}`,
            category: `${category} ${ageGroup}`,
            isOverride
          }
        };
      } else {
        console.log(`⚠️ Table lookup failed for ${tableName}, falling back to dynamic calculation`);
      }
    } else {
      console.log(`⚠️ No table available for ${category} ${ageGroup}, using dynamic calculation`);
    }
    
    // Use dynamic calculation as fallback
    const result = this.calculateDynamicContribution(category, ageGroup, salary);
    return {
      ...result,
      age,
      breakdown: {
        type: 'dynamic_fallback',
        category: `${category} ${ageGroup}`,
        employeeRate: category === 'malaysian' && ageGroup === 'above_60' ? '0%' : 
                     (category === 'non_malaysian_registered_after_1998' && ageGroup === 'above_60') ? '5.5%' :
                     ((category === 'non_malaysian_pr' || category === 'non_malaysian_registered_before_1998') && ageGroup === 'above_60') ? '5.5%' : '11%',
        employerRate: (category === 'non_malaysian_registered_after_1998') ? 'Fixed RM5.00' :
                     (category === 'malaysian' && ageGroup === 'above_60') ? '4%' :
                     ((category === 'non_malaysian_pr' || category === 'non_malaysian_registered_before_1998') && ageGroup === 'above_60') ? '6%' : '12%',
        employeeCalculation: result.employeeContribution > 0 ? 
          `${((result.employeeContribution / salary) * 100).toFixed(1)}% of RM${salary} = RM${result.employeeContribution.toFixed(2)}` : 
          'No contribution (Age 60+)',
        employerCalculation: (category === 'non_malaysian_registered_after_1998') ? 
          'Fixed RM5.00' : 
          `${((result.employerContribution / salary) * 100).toFixed(1)}% of RM${salary} = RM${result.employerContribution.toFixed(2)}`,
        totalCalculation: category === 'malaysian' && ageGroup === 'above_60' ? 
          `Total rounded up to next ringgit: RM${result.totalContribution}` :
          `Total: RM${result.totalContribution.toFixed(2)}`,
        isOverride
      }
    };
  }
}
