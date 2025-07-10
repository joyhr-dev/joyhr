import { supabase } from "@/integrations/supabase/client";
import { EPFContributionData, EPFCalculationResult, EPFCategory, AgeGroup } from "@/types/payroll";

export class EPFCalculationService {
  
  static determineEmployeeCategory(nationality: string, dateOfBirth: string): { category: EPFCategory; ageGroup: AgeGroup; age: number } {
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
    
    // Determine category based on nationality
    const nationalityLower = nationality?.toLowerCase() || '';
    if (nationalityLower.includes('malaysian') || nationalityLower.includes('malaysia')) {
      category = 'malaysian';
    } else if (nationalityLower.includes('permanent resident') || nationalityLower.includes('pr')) {
      category = 'non_malaysian_pr';
    } else {
      category = 'non_malaysian';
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
        .select('epf_category, epf_age_group, epf_category_override')
        .eq('id', employeeId)
        .single();

      if (error) {
        console.warn('Could not fetch employee EPF override data:', error);
      }

      // Calculate actual age from date of birth
      const autoCategory = this.determineEmployeeCategory(nationality, dateOfBirth);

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
  
  static getTableName(category: EPFCategory, ageGroup: AgeGroup): string | null {
    if (category === 'malaysian' && ageGroup === 'below_60') {
      return 'Section A_epf_malaysian_below60';
    } else if (category === 'non_malaysian' && ageGroup === 'below_60') {
      return 'Section B_epf_nonmalaysian_below60';
    } else if (category === 'malaysian' && ageGroup === 'above_60') {
      return 'Section E_epf_malaysian_above60';
    }
    
    // For categories that don't have tables (Section C and D), return null to force dynamic calculation
    console.log(`No table available for ${category} ${ageGroup}, will use dynamic calculation`);
    return null;
  }
  
  static async lookupFixedContribution(tableName: string, salary: number): Promise<EPFContributionData | null> {
    try {
      console.log(`🔍 EPF Fixed Lookup: Searching ${tableName} for salary RM${salary}`);
      
      // Set a reasonable timeout and limit results for performance
      const maxResults = 50;
      
      let data: any[] | null = null;
      let error: any = null;
      
      if (tableName === 'Section A_epf_malaysian_below60') {
        const result = await supabase
          .from('Section A_epf_malaysian_below60')
          .select('*')
          .order('salary_max', { ascending: true })
          .limit(maxResults);
        data = result.data;
        error = result.error;
      } else if (tableName === 'Section E_epf_malaysian_above60') {
        const result = await supabase
          .from('Section E_epf_malaysian_above60')
          .select('*')
          .order('salary_max', { ascending: true })
          .limit(maxResults);
        data = result.data;
        error = result.error;
      } else if (tableName === 'Section B_epf_nonmalaysian_below60') {
        const result = await supabase
          .from('Section B_epf_nonmalaysian_below60')
          .select('*')
          .order('salary_max', { ascending: true })
          .limit(maxResults);
        data = result.data;
        error = result.error;
      } else {
        console.error(`❌ Unknown table name: ${tableName}`);
        return null;
      }
      
      if (error) {
        console.error('❌ Error fetching EPF data:', error);
        return null;
      }
      
      if (!data || data.length === 0) {
        console.error(`❌ No data found in table: ${tableName}`);
        return null;
      }
      
      console.log(`📊 Found ${data.length} salary brackets in ${tableName}`);
      
      // Check if salary is too high for table lookup (e.g., above RM5000 for Malaysian above 60)
      const maxSalaryInTable = Math.max(...data.map(row => this.parseContributionValue(row.salary_max)).filter(val => val !== Infinity && !isNaN(val)));
      
      if (salary > maxSalaryInTable && maxSalaryInTable > 0) {
        console.log(`💰 Salary RM${salary} exceeds table maximum RM${maxSalaryInTable}, using dynamic calculation`);
        return null;
      }
      
      // Find the appropriate salary range
      for (const [index, row] of data.entries()) {
        const salaryMin = row.salary_min;
        const salaryMax = row.salary_max;
        const employeeContrib = row.employee_contribution;
        const employerContrib = row.employer_contribution;
        const totalContrib = row.total_contribution;
        
        if (this.isInSalaryRange(salary, salaryMin, salaryMax)) {
          console.log(`✅ MATCH FOUND in bracket ${index + 1}:`);
          
          // Parse contribution values using the enhanced parser
          const employeeAmount = this.parseContributionValue(employeeContrib);
          const employerAmount = this.parseContributionValue(employerContrib);
          const totalAmount = this.parseContributionValue(totalContrib);
          
          console.log(`💰 Parsed Values:`);
          console.log(`   Employee: RM${employeeAmount.toFixed(2)}`);
          console.log(`   Employer: RM${employerAmount.toFixed(2)}`);
          console.log(`   Total: RM${totalAmount.toFixed(2)}`);
          
          return {
            Salary_Min: String(salaryMin || '0'),
            Salary_Max: salaryMax,
            Employee_Contribution: String(employeeAmount),
            Employer_Contribution: String(employerAmount),
            Total_Contribution: String(totalAmount)
          };
        }
        
        // Stop early if we've checked enough brackets and salary is clearly higher than this range
        if (index > 10 && salary > this.parseContributionValue(salaryMax) * 10) {
          console.log(`⚡ Early exit: Salary RM${salary} is much higher than current bracket range`);
          break;
        }
      }
      
      console.log(`❌ No matching salary range found for RM${salary} in ${tableName}`);
      return null;
    } catch (error) {
      console.error('❌ Error in lookupFixedContribution:', error);
      return null;
    }
  }
  
  static calculateDynamicContribution(category: EPFCategory, ageGroup: AgeGroup, salary: number): EPFCalculationResult {
    let employeeRate = 0;
    let employerRate = 0;
    let employerFixed = 0;
    
    console.log(`🧮 Dynamic EPF calculation for: ${category} ${ageGroup}, salary: RM${salary}`);
    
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
      // Special handling for wages > RM20,000
      if (salary > 20000) {
        employeeRate = 0; // 0%
        employerRate = 0.04; // 4%
        
        const employeeContribution = salary * employeeRate; // 0
        const employerContribution = salary * employerRate; // 4%
        const totalContribution = Math.ceil(employeeContribution + employerContribution); // Round up to next ringgit
        
        console.log(`🧮 Category E > RM20,000 calculation:
          Employee: 0% of RM${salary} = RM${employeeContribution.toFixed(2)}
          Employer: 4% of RM${salary} = RM${employerContribution.toFixed(2)}
          Total: RM${totalContribution} (rounded up to next ringgit)`);
        
        return {
          employerContribution,
          employeeContribution,
          totalContribution,
          category,
          ageGroup
        };
      } else {
        // For wages ≤ RM20,000, use table lookup or standard rates
        employeeRate = 0; // 0%
        employerRate = 0.04; // 4%
      }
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
    
    console.log(`🧮 Dynamic EPF calculation result:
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
    
    // Handle enhanced EPF bonus calculation
    if (useEnhancedEpfForBonus && basicSalary && basicSalary <= 5000 && salary > 5000) {
      console.log(`✨ Enhanced EPF Calculation:`);
      console.log(`   Basic Salary: RM${basicSalary} (≤ RM5,000) ✓`);
      console.log(`   Total Monthly Wages: RM${salary} (> RM5,000) ✓`);
      
      // For enhanced EPF: Employee contribution based on monthly wages table, Employer 13%
      let employeeContribution = 0;
      
      // Get employee contribution from table based on total monthly wages
      if (employeeId) {
        const epfCategoryData = await this.getEmployeeEPFCategory(employeeId, nationality, dateOfBirth);
        const tableName = this.getTableName(epfCategoryData.category, epfCategoryData.ageGroup);
        
        if (tableName) {
          const fixedData = await this.lookupFixedContribution(tableName, salary);
          
          if (fixedData) {
            employeeContribution = this.parseContributionValue(fixedData.Employee_Contribution);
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
        category: 'malaysian',
        ageGroup: 'below_60',
        breakdown: {
          type: 'enhanced',
          employeeRate: 'Table-based',
          employerRate: '13%',
          basicSalary,
          totalWages: salary,
          employeeCalculation: `Table lookup for RM${salary}`,
          employerCalculation: `13% of RM${salary} = RM${enhancedEmployerContribution.toFixed(2)}`
        }
      };
    }
    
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
    
    // Category E Malaysian above 60 are NOT entitled to enhanced EPF
    if (category === 'malaysian' && ageGroup === 'above_60' && useEnhancedEpfForBonus) {
      console.log(`❌ Category E Malaysian above 60 is NOT entitled to enhanced EPF bonus calculation`);
      // Fall through to normal calculation
    }

    // For Category E Malaysian above 60 with salaries > RM20,000, use special calculation
    if (category === 'malaysian' && ageGroup === 'above_60' && salary > 20000) {
      console.log(`🔥 Category E Malaysian above 60 with salary > RM20,000 - using special calculation`);
      const result = this.calculateDynamicContribution(category, ageGroup, salary);
      return {
        ...result,
        age,
        breakdown: {
          type: 'dynamic_category_e_high_salary',
          category: `${category} ${ageGroup}`,
          employeeRate: '0%',
          employerRate: '4%',
          employeeCalculation: `0% of RM${salary} = RM${result.employeeContribution.toFixed(2)}`,
          employerCalculation: `4% of RM${salary} = RM${result.employerContribution.toFixed(2)}`,
          totalCalculation: `Total rounded up to next ringgit: RM${result.totalContribution}`,
          isOverride
        }
      };
    }

    // Try table lookup for Category E Malaysian above 60 with salaries ≤ RM20,000
    if (category === 'malaysian' && ageGroup === 'above_60') {
      const tableName = this.getTableName(category, ageGroup);
      
      if (tableName) {
        console.log(`📊 Using fixed lookup table for Category E: ${tableName}`);
        
        const fixedData = await this.lookupFixedContribution(tableName, salary);
        
        if (fixedData) {
          const employeeContribution = this.parseContributionValue(fixedData.Employee_Contribution);
          const employerContribution = this.parseContributionValue(fixedData.Employer_Contribution);
          let totalContribution = this.parseContributionValue(fixedData.Total_Contribution);
          
          // Round up to next ringgit for Category E
          totalContribution = Math.ceil(totalContribution);
          
          console.log(`✅ Fixed EPF lookup result for Category E${isOverride ? ' (manual override)' : ''}:`);
          console.log(`   Employee: RM${employeeContribution.toFixed(2)}`);
          console.log(`   Employer: RM${employerContribution.toFixed(2)}`);
          console.log(`   Total: RM${totalContribution} (rounded up)`);
          
          return {
            employerContribution,
            employeeContribution,
            totalContribution,
            category,
            ageGroup,
            age,
            breakdown: {
              type: 'table_category_e',
              salaryRange: `${fixedData.Salary_Min} - ${fixedData.Salary_Max || 'unlimited'}`,
              employeeCalculation: `Table lookup: RM${employeeContribution.toFixed(2)}`,
              employerCalculation: `Table lookup: RM${employerContribution.toFixed(2)}`,
              totalCalculation: `Total rounded up to next ringgit: RM${totalContribution}`,
              category: `${category} ${ageGroup}`,
              isOverride
            }
          };
        } else {
          console.log(`⚠️ Fixed lookup failed for ${tableName}, falling back to dynamic calculation`);
        }
      }
    }
    
    // For salaries above table limits or if lookup fails/times out, use dynamic calculation
    if (salary > 5000 || (category === 'malaysian' && ageGroup === 'above_60')) {
      console.log(`💰 Using dynamic calculation for ${category} ${ageGroup}`);
      const result = this.calculateDynamicContribution(category, ageGroup, salary);
      return {
        ...result,
        age,
        breakdown: {
          type: 'dynamic',
          category: `${category} ${ageGroup}`,
          employeeRate: category === 'malaysian' && ageGroup === 'above_60' ? '0%' : 
                       category === 'non_malaysian' && ageGroup === 'above_60' ? '5.5%' :
                       category === 'non_malaysian_pr' && ageGroup === 'above_60' ? '5.5%' : '11%',
          employerRate: category === 'non_malaysian' ? 'Fixed RM5.00' :
                       category === 'malaysian' && ageGroup === 'above_60' ? '4%' :
                       category === 'non_malaysian_pr' && ageGroup === 'above_60' ? '6%' : '12%',
          employeeCalculation: result.employeeContribution > 0 ? 
            `${((result.employeeContribution / salary) * 100).toFixed(1)}% of RM${salary} = RM${result.employeeContribution.toFixed(2)}` : 
            'No contribution (Age 60+)',
          employerCalculation: category === 'non_malaysian' ? 
            'Fixed RM5.00' : 
            `${((result.employerContribution / salary) * 100).toFixed(1)}% of RM${salary} = RM${result.employerContribution.toFixed(2)}`,
          totalCalculation: category === 'malaysian' && ageGroup === 'above_60' ? 
            `Total rounded up to next ringgit: RM${result.totalContribution}` :
            `Total: RM${result.totalContribution.toFixed(2)}`,
          isOverride
        }
      };
    }
    
    // Try table lookup for other categories with salaries ≤ RM5000
    const tableName = this.getTableName(category, ageGroup);
    
    if (tableName) {
      console.log(`📊 Using fixed lookup table: ${tableName}`);
      
      const fixedData = await this.lookupFixedContribution(tableName, salary);
      
      if (fixedData) {
        const employeeContribution = this.parseContributionValue(fixedData.Employee_Contribution);
        const employerContribution = this.parseContributionValue(fixedData.Employer_Contribution);
        const totalContribution = this.parseContributionValue(fixedData.Total_Contribution);
        
        console.log(`✅ Fixed EPF lookup result${isOverride ? ' (manual override)' : ''}:`);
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
            type: 'table',
            salaryRange: `${fixedData.Salary_Min} - ${fixedData.Salary_Max || 'unlimited'}`,
            employeeCalculation: `Table lookup: RM${employeeContribution.toFixed(2)}`,
            employerCalculation: `Table lookup: RM${employerContribution.toFixed(2)}`,
            category: `${category} ${ageGroup}`,
            isOverride
          }
        };
      } else {
        console.log(`⚠️ Fixed lookup failed for ${tableName}, falling back to dynamic calculation`);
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
        type: 'dynamic',
        category: `${category} ${ageGroup}`,
        employeeRate: category === 'malaysian' && ageGroup === 'above_60' ? '0%' : 
                     category === 'non_malaysian' && ageGroup === 'above_60' ? '5.5%' :
                     category === 'non_malaysian_pr' && ageGroup === 'above_60' ? '5.5%' : '11%',
        employerRate: category === 'non_malaysian' ? 'Fixed RM5.00' :
                     category === 'malaysian' && ageGroup === 'above_60' ? '4%' :
                     category === 'non_malaysian_pr' && ageGroup === 'above_60' ? '6%' : '12%',
        employeeCalculation: result.employeeContribution > 0 ? 
          `${((result.employeeContribution / salary) * 100).toFixed(1)}% of RM${salary} = RM${result.employeeContribution.toFixed(2)}` : 
          'No contribution (Age 60+)',
        employerCalculation: category === 'non_malaysian' ? 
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
