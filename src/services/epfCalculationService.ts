
import { EPFCalculationResult, EPFCategory, AgeGroup } from "@/types/payroll";
import { EPFCategoryService } from "./epf/epf-category-service";
import { EPFTableService } from "./epf/epf-table-service";

export class EPFCalculationService {
  // Re-export methods from EPFCategoryService and EPFTableService for compatibility
  static async getEmployeeEPFCategory(
    employeeId: string,
    nationality: string,
    dateOfBirth: string
  ) {
    return EPFCategoryService.getEmployeeEPFCategory(employeeId, nationality, dateOfBirth);
  }

  static getTableName(category: EPFCategory, ageGroup: AgeGroup) {
    return EPFTableService.getTableName(category, ageGroup);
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
      const epfCategoryData = await EPFCategoryService.getEmployeeEPFCategory(employeeId, nationality, dateOfBirth);
      category = epfCategoryData.category;
      ageGroup = epfCategoryData.ageGroup;
      isOverride = epfCategoryData.isOverride;
      age = epfCategoryData.age;
      
      if (isOverride) {
        console.log(`🔧 Using manual EPF override: ${category} ${ageGroup}`);
      }
    } else {
      const autoCategory = EPFCategoryService.determineEmployeeCategory(nationality, dateOfBirth);
      category = autoCategory.category;
      ageGroup = autoCategory.ageGroup;
      age = autoCategory.age;
    }
    
    console.log(`📋 Final EPF Category: ${category} ${ageGroup}${isOverride ? ' (manual override)' : ' (auto-determined)'}`);
    console.log(`👤 Employee Age: ${age} years`);
    
    // Handle enhanced EPF bonus calculation - ONLY for Category A and Category C
    if (useEnhancedEpfForBonus && basicSalary && basicSalary <= 5000 && salary > 5000) {
      // FIXED: Enhanced EPF eligibility - ONLY Category A and Category C
      // Category A: Malaysian OR Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and below 60
      // Category C: Permanent Residents OR Non-Malaysians (registered before 1 Aug 1998) and 60+ years
      // EXCLUDED: Category E (Malaysian above 60) - they are NOT eligible for enhanced EPF
      const isEligibleForEnhancedEpf = 
        ((category === 'malaysian' || category === 'non_malaysian_pr' || category === 'non_malaysian_registered_before_1998') && ageGroup === 'below_60') || // Category A
        ((category === 'non_malaysian_pr' || category === 'non_malaysian_registered_before_1998') && ageGroup === 'above_60'); // Category C only - EXCLUDES malaysian above 60
      
      if (!isEligibleForEnhancedEpf) {
        console.log(`❌ Employee is ${category} ${ageGroup} - NOT eligible for enhanced EPF`);
        console.log(`✅ Enhanced EPF applies ONLY to:`);
        console.log(`   - Category A: Malaysian OR Permanent Residents OR Non-Malaysians (EPF registered before 1 Aug 1998) and below 60 years old`);
        console.log(`   - Category C: Permanent Residents OR Non-Malaysians (EPF registered before 1 Aug 1998) and 60+ years old`);
        console.log(`❌ Category E (Malaysian above 60) is NOT eligible for enhanced EPF`);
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
          const tableName = EPFTableService.getTableName(category, ageGroup);
          
          if (tableName) {
            const lookupData = await EPFTableService.lookupEPFContribution(tableName, salary);
            
            if (lookupData) {
              employeeContribution = EPFTableService.parseContributionValue(lookupData.Employee_Contribution);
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
            eligibilityNote: `Enhanced EPF applies to Category A and Category C only (NOT Category E - Malaysian above 60)`
          }
        };
      }
    }

    // Try table lookup first for all categories
    const tableName = EPFTableService.getTableName(category, ageGroup);
    
    if (tableName) {
      console.log(`📊 Using table lookup: ${tableName}`);
      
      const lookupData = await EPFTableService.lookupEPFContribution(tableName, salary);
      
      if (lookupData) {
        const employeeContribution = EPFTableService.parseContributionValue(lookupData.Employee_Contribution);
        const employerContribution = EPFTableService.parseContributionValue(lookupData.Employer_Contribution);
        const totalContribution = EPFTableService.parseContributionValue(lookupData.Total_Contribution);
        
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
