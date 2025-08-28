# Enhanced MTD Calculator with Input Fields

## Overview

This enhanced MTD (Monthly Tax Deduction) calculator provides a comprehensive input form that allows users to customize all parameters required by your Python MTD calculation engine. It integrates with your existing Supabase database to load YTD (Year-to-Date) data and provides a user-friendly interface for accurate MTD calculations.

## Features

### ✅ **Complete Input Coverage**
All 25 required fields from your Python MTD calculator are supported:
- Basic salary and allowances
- Employee category selection
- Year-to-date tracking (income, EPF, MTD, zakat, levy, SOCSO)
- Current month contributions
- Family status and tax reliefs
- Additional reliefs and benefits

### ✅ **Database Integration**
- Automatically loads existing employee data from Supabase
- Fetches YTD tracking data from `employee_ytd_tracking` table
- Maps employee categories to Python-compatible format
- Provides "Reset to Database Values" functionality

### ✅ **User-Friendly Interface**
- Logical grouping of related fields
- Real-time validation and formatting
- Responsive design for all screen sizes
- Clear visual indicators and tooltips

### ✅ **Calculation Results**
- Detailed breakdown of MTD calculation
- Integration with existing explanation components
- Export and comparison capabilities
- Bulk calculation support

## Components Created

### 1. `MTDCalculationInputForm.tsx`
The main input form component with all required fields organized in logical sections:

```typescript
interface MTDInputData {
  // Basic salary and allowances
  basic_salary: number;
  monthly_allowance: number;
  employee_category: 'normal' | 'non_resident' | 'rep' | 'knowledge_worker' | 'c_suite';
  
  // Time-based calculations
  months_remaining: number;
  
  // Year-to-date income tracking
  ytd_income: number;
  
  // EPF contributions
  ytd_epf: number;
  epf_monthly: number;
  voluntary_epf: number;
  
  // MTD tracking
  ytd_mtd: number;
  
  // Zakat tracking
  ytd_zakat: number;
  current_month_zakat: number;
  
  // Levy tracking (HRDC and other levies)
  ytd_levy: number;
  current_month_levy: number;
  
  // Family status for tax reliefs
  is_married: boolean;
  spouse_is_working: boolean;
  
  // Children details for tax reliefs
  children_u18: number;
  children_studying_8k: number;
  disabled_children: number;
  disabled_children_studying: number;
  
  // Additional reliefs
  ytd_additional_reliefs: number;
  current_additional_reliefs: number;
  
  // Additional income and benefits
  current_additional_income: number;
  current_bik: number;
  
  // SOCSO tracking
  ytd_socso: number;
  current_month_socso: number;
}
```

### 2. `EnhancedMTDCalculator.tsx`
A wrapper component that integrates the input form with calculation logic:

```typescript
<EnhancedMTDCalculator
  employee={employeeData}
  onCalculationComplete={(result) => {
    // Handle calculation results
    console.log('MTD Result:', result);
  }}
/>
```

### 3. `MTDCalculatorDemo.tsx`
A demo page showcasing the functionality with sample data.

## Database Integration

### YTD Data Loading
The form automatically loads data from your existing database structure:

```typescript
// Load employee data
const { data: employeeData } = await supabase
  .from('employees')
  .select(`
    basic_salary,
    monthly_allowance,
    allowances,
    employee_category,
    is_married,
    spouse_is_working,
    number_of_children,
    children_studying_8k,
    disabled_children,
    disabled_children_studying,
    ytd_salary,
    epf_accumulated_ytd,
    epf_monthly_contribution,
    voluntary_epf,
    ytd_mtd,
    zakat_accumulated_ytd,
    zakat_current_month,
    ytd_levy,
    current_month_levy,
    ytd_additional_reliefs,
    current_additional_reliefs,
    current_additional_income,
    current_bik,
    ytd_socso,
    current_month_socso,
    remaining_months
  `)
  .eq('id', employeeId)
  .single();

// Load YTD tracking data
const { data: ytdData } = await supabase
  .from('employee_ytd_tracking')
  .select('*')
  .eq('employee_id', employeeId)
  .eq('year', currentYear)
  .maybeSingle();
```

### Employee Category Mapping
Automatic conversion between frontend and Python-compatible categories:

```typescript
const mapEmployeeCategoryForPython = (category?: string): 'normal' | 'non_resident' | 'rep' | 'knowledge_worker' | 'c_suite' => {
  if (!category) return 'normal';
  const categoryLower = category.toLowerCase();
  if (categoryLower === 'resident') return 'normal';
  if (categoryLower === 'non_resident') return 'non_resident';
  if (categoryLower === 'rep') return 'rep';
  if (categoryLower === 'knowledge_worker') return 'knowledge_worker';
  if (categoryLower === 'c_suite') return 'c_suite';
  return 'normal';
};
```

## Usage Examples

### 1. Individual MTD Calculation
```typescript
import { EnhancedMTDCalculator } from '@/components/hr/payroll/EnhancedMTDCalculator';

function PayrollPage() {
  return (
    <EnhancedMTDCalculator
      employee={employeeData}
      onCalculationComplete={(result) => {
        // Handle the calculation result
        setMtdResult(result);
      }}
    />
  );
}
```

### 2. Bulk MTD Calculation
```typescript
import { EnhancedMTDService } from '@/services/payroll/enhanced-mtd-service';

async function calculateBulkMTD(employees: EmployeeForMTD[]) {
  const results = [];
  
  for (const employee of employees) {
    const result = await EnhancedMTDService.calculateComprehensiveMTD(employee);
    results.push(result);
  }
  
  return results;
}
```

### 3. Custom Input Data
```typescript
const customInputData = {
  basic_salary: 5000,
  monthly_allowance: 500,
  employee_category: 'normal',
  months_remaining: 8,
  ytd_income: 45000,
  ytd_epf: 4500,
  epf_monthly: 500,
  voluntary_epf: 0,
  ytd_mtd: 0,
  ytd_zakat: 0,
  current_month_zakat: 0,
  ytd_levy: 0,
  current_month_levy: 0,
  is_married: false,
  spouse_is_working: false,
  children_u18: 0,
  children_studying_8k: 0,
  disabled_children: 0,
  disabled_children_studying: 0,
  ytd_additional_reliefs: 0,
  current_additional_reliefs: 0,
  current_additional_income: 0,
  current_bik: 0,
  ytd_socso: 0,
  current_month_socso: 0,
};
```

## Integration with Existing System

### 1. Replace Existing MTD Calculator
You can replace your existing MTD calculator with the enhanced version:

```typescript
// Before
<MTDCalculator employee={employee} />

// After
<EnhancedMTDCalculator employee={employee} />
```

### 2. Add to Payroll Processing
Integrate with your existing payroll processing:

```typescript
// In your payroll calculation flow
const mtdResult = await EnhancedMTDService.calculateComprehensiveMTD(
  employee,
  currentMonth,
  {
    bonusThisMonth: bonusAmount,
    allowancesThisMonth: additionalAllowances,
    otherBenefits: benefitsInKind
  }
);
```

### 3. Update Database Schema
Ensure your database has all required fields (already present based on your migrations):

```sql
-- These fields should already exist in your employees table
ALTER TABLE employees ADD COLUMN IF NOT EXISTS monthly_allowance numeric DEFAULT 0;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS voluntary_epf numeric DEFAULT 0;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS ytd_levy numeric DEFAULT 0;
-- ... (other fields from your migrations)
```

## Benefits

### ✅ **Accuracy**
- All required fields are covered
- Proper validation and data types
- Integration with existing database

### ✅ **User Experience**
- Intuitive form layout
- Real-time feedback
- Mobile-responsive design

### ✅ **Maintainability**
- Modular component structure
- Type-safe interfaces
- Clear separation of concerns

### ✅ **Scalability**
- Supports bulk calculations
- Easy to extend with new fields
- Performance optimized

## Testing

Use the demo component to test the functionality:

```typescript
import { MTDCalculatorDemo } from '@/components/hr/payroll/MTDCalculatorDemo';

// In your test page
<MTDCalculatorDemo />
```

This provides sample data and allows you to test both individual and bulk calculations.

## Next Steps

1. **Integration**: Replace your existing MTD calculator with the enhanced version
2. **Testing**: Use the demo component to verify functionality
3. **Customization**: Adjust the form layout and validation as needed
4. **Deployment**: Deploy to your production environment
5. **Training**: Train users on the new input fields and features

The enhanced MTD calculator provides a complete solution for accurate MTD calculations with full user control over all parameters required by your Python calculation engine. 