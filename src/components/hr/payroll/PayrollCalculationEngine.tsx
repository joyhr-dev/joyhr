
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calculator, Users, TrendingUp, AlertCircle, CheckCircle, ArrowLeft, ArrowRight, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { usePayrollData } from '@/hooks/usePayrollData';
import { Employee, AllowanceType, PayrollEntry } from '@/types/payroll';
import { EmployeePayrollForm } from './components/EmployeePayrollForm';
import { PayrollMTDCalculator } from './PayrollMTDCalculator';
import { UnifiedPayrollInput } from './UnifiedPayrollInput';
import { MasterDetailPayrollInput } from './MasterDetailPayrollInput';
import { PayrollProgressBar } from './PayrollProgressBar';

export interface AdditionalPaymentsData {
  [employeeId: string]: {
    incentives?: number;
    overtime?: number;
    overtimeEntries?: Array<{ id: string; hours: number; factor: number; amount: number }>;
    additionalSalary?: number;
    bonus?: number;
  };
}

interface PayrollCalculationEngineProps {
  employees: Employee[];
  allowanceTypes: AllowanceType[];
  payrollEndDate?: string;
  selectedPayrollMonth: number;
  selectedPayrollYear: number;
  payrollOptions?: {
    includeIncentives: boolean;
    includeOvertime: boolean;
    includeAdditionalSalary: boolean;
    includeBonus: boolean;
  };
  onCalculationComplete: (entries: PayrollEntry[]) => void;
}

export const PayrollCalculationEngine: React.FC<PayrollCalculationEngineProps> = ({
  employees,
  allowanceTypes,
  payrollEndDate,
  selectedPayrollMonth,
  selectedPayrollYear,
  payrollOptions,
  onCalculationComplete
}) => {
  const [currentStep, setCurrentStep] = useState<'unified-input' | 'mtd-calculation' | 'final-calculation'>('unified-input');
  const [useEnhancedEpfForBonus, setUseEnhancedEpfForBonus] = useState(false);

  const [mtdResults, setMtdResults] = useState<any[]>([]);
  const [unifiedPayrollData, setUnifiedPayrollData] = useState<AdditionalPaymentsData>({});
  const [isDataEntryComplete, setIsDataEntryComplete] = useState(false);
  const [isMtdCalculationComplete, setIsMtdCalculationComplete] = useState(false);
  
  const { toast } = useToast();

  const {
    employeeData,
    payrollEntries,
    isCalculating,
    initializeEmployeeData,
    updateEmployeeField,
    updateEmployeeAllowance,
    updateEmployeeDeduction,
    updateEmployeeAdditionalIncome, // Add this
    calculateAllPayroll
  } = usePayrollData();

  // Initialize employee data only once when employees change
  useEffect(() => {
    if (employees.length > 0 && employeeData.length === 0) {
      console.log('🚀 Initializing payroll data for', employees.length, 'employees');
      initializeEmployeeData(employees);
    }
  }, [employees, employeeData.length, initializeEmployeeData]);

  const handleUnifiedInputComplete = (paymentsData: AdditionalPaymentsData) => {
    console.log('💰 Unified payroll input completed:', paymentsData);
    setUnifiedPayrollData(paymentsData);
    
    // Apply all data to employeeData
    Object.entries(paymentsData).forEach(([empId, data]) => {
      if (data.bonus) updateEmployeeField(empId, 'bonus', data.bonus);
      if (data.overtime) updateEmployeeField(empId, 'overtime_amount', data.overtime);
      if (data.incentives) updateEmployeeField(empId, 'commission', data.incentives); // Map incentives to commission
      
      // Apply allowances
      if (data.allowances) {
        Object.entries(data.allowances).forEach(([type, value]) => {
          updateEmployeeAllowance(empId, type, value as number);
        });
      }
      
      // Apply deductions
      if (data.deductions) {
        Object.entries(data.deductions).forEach(([type, value]) => {
          updateEmployeeDeduction(empId, type, value as number);
        });
      }
    });
    
    setIsDataEntryComplete(true);
    setCurrentStep('mtd-calculation');
  };

  const handleMTDCalculationComplete = useCallback((results: any[]) => {
    console.log('💰 MTD calculation completed with', results.length, 'results');
    setMtdResults(results);
    setIsMtdCalculationComplete(true);
    setCurrentStep('final-calculation');
  }, []);

  const handleFinalCalculation = async () => {
    console.log('🔧 Starting final payroll calculation with MTD integration');
    
    try {
      // Calculate payroll entries first (this already includes Python MTD calculation)
      console.log(`📅 Payroll run for: ${selectedPayrollMonth}/${selectedPayrollYear}`);
      console.log(`📅 Months remaining: ${(() => {
        if (selectedPayrollYear === 2025) {
          if (selectedPayrollMonth === 8) return 4;      // Aug: Sep, Oct, Nov, Dec
          if (selectedPayrollMonth === 9) return 3;      // Sep: Oct, Nov, Dec
          if (selectedPayrollMonth === 10) return 2;     // Oct: Nov, Dec
          if (selectedPayrollMonth === 11) return 1;     // Nov: Dec
          if (selectedPayrollMonth === 12) return 0;     // Dec: No months left
        }
        return Math.max(0, 12 - selectedPayrollMonth);
      })()}`);
      
      const entries = await calculateAllPayroll(useEnhancedEpfForBonus, selectedPayrollMonth, selectedPayrollYear);
      
      console.log('📊 Initial payroll entries calculated:', entries.length);
      
      // Process entries to ensure MTD values are correctly set
      const finalEntries = entries.map(entry => {
        console.log(`🔍 Processing entry for ${entry.employee_name}:`);
        console.log(`  - Current MTD: RM ${entry.statutory_deductions.mtd}`);
        console.log(`  - Python response:`, entry.python_response);
        
        // Get the final MTD value from the Python response
        let finalMtdValue = entry.statutory_deductions.mtd || 0;
        
        if (entry.python_response && entry.python_response.final_mtd) {
          finalMtdValue = entry.python_response.final_mtd;
          console.log(`  - Using Python final_mtd: RM ${finalMtdValue}`);
        } else if (entry.python_response && entry.python_response.total_mtd) {
          finalMtdValue = entry.python_response.total_mtd;
          console.log(`  - Using Python total_mtd: RM ${finalMtdValue}`);
        } else {
          console.log(`  - Using statutory_deductions.mtd: RM ${finalMtdValue}`);
        }
        
        // Recalculate net pay with the correct MTD value
        const totalOtherDeductions = Object.values(entry.deductions || {}).reduce((sum, val) => sum + (Number(val) || 0), 0);
        const newNetPay = entry.gross_pay - (
          entry.statutory_deductions.epf + 
          entry.statutory_deductions.socso + 
          entry.statutory_deductions.eis + 
          entry.statutory_deductions.hrdc +
          finalMtdValue +
          totalOtherDeductions
        );
        
        console.log(`  - Final MTD: RM ${finalMtdValue}`);
        console.log(`  - New Net Pay: RM ${newNetPay}`);
        
        return {
          ...entry,
          statutory_deductions: {
            ...entry.statutory_deductions,
            mtd: finalMtdValue
          },
          net_pay: newNetPay,
          // Ensure Python response is properly set
          python_response: entry.python_response || null
        };
      });

      console.log('✅ Final payroll calculation completed with MTD integration');
      console.log('📊 Final entries with MTD:', finalEntries.map(entry => ({
        employee: entry.employee_name,
        mtd: entry.statutory_deductions.mtd,
        net_pay: entry.net_pay,
        has_python_response: !!entry.python_response
      })));
      
      onCalculationComplete(finalEntries);
      
      toast({
        title: "Payroll Calculation Complete",
        description: `Successfully calculated payroll for ${finalEntries.length} employees with Python MTD calculations.`,
      });
    } catch (error) {
      console.error('❌ Payroll calculation failed:', error);
      toast({
        title: "Calculation Error",
        description: "Failed to calculate payroll. Please check employee data and try again.",
        variant: "destructive",
      });
    }
  };

  const handleBackToUnifiedInput = () => {
    setCurrentStep('unified-input');
    setIsDataEntryComplete(false);
  };

  const handleBackToMTD = () => {
    setCurrentStep('mtd-calculation');
    setIsMtdCalculationComplete(false);
  };

  // Get current step number for progress bar
  const getCurrentStepNumber = () => {
    switch (currentStep) {
      case 'unified-input': return 1;
      case 'mtd-calculation': return 2;
      case 'final-calculation': return 3;
      default: return 1;
    }
  };

  // Step 1: Unified Input (Additional Payments + Allowances + Deductions)
  if (currentStep === 'unified-input') {
    return (
      <div className="space-y-6">
        {/* Progress Bar */}
        <PayrollProgressBar
          currentStep={1}
          totalSteps={3}
          stepLabels={['Payroll Input', 'MTD Calculation', 'Final Review']}
        />

        <MasterDetailPayrollInput
          employees={employees}
          payrollOptions={payrollOptions || {
            includeIncentives: true,
            includeOvertime: true,
            includeAdditionalSalary: true,
            includeBonus: true,
            includeClaims: true,
            includeAllowances: true,
            includeLeave: true,
            includeDeductions: true
          }}
          allowanceTypes={allowanceTypes}
          payrollMonth={selectedPayrollMonth}
          payrollYear={selectedPayrollYear}
          onComplete={handleUnifiedInputComplete}
          onBack={() => {}} // Handled by parent
        />
      </div>
    );
  }

  // Old data-entry step removed - now using unified input

  // Step 2: MTD Calculation
  if (currentStep === 'mtd-calculation') {
    return (
      <div className="space-y-6">
        {/* Progress Bar */}
        <PayrollProgressBar
          currentStep={2}
          totalSteps={3}
          stepLabels={['Payroll Input', 'MTD Calculation', 'Final Review']}
        />

        {/* MTD Calculation Content */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-blue-600" />
              Monthly Tax Deduction (MTD)
            </CardTitle>
            <CardDescription>
              Calculate MTD using the enhanced Python calculation engine
            </CardDescription>
          </CardHeader>
        </Card>

        <PayrollMTDCalculator
          employees={employees}
          payrollEndDate={payrollEndDate}
          onMTDCalculated={handleMTDCalculationComplete}
        />
      </div>
    );
  }

  // Step 3: Final Calculation
  if (currentStep === 'final-calculation') {
    return (
      <div className="space-y-6">
        {/* Progress Bar */}
        <PayrollProgressBar
          currentStep={3}
          totalSteps={3}
          stepLabels={['Payroll Input', 'MTD Calculation', 'Final Review']}
        />

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Complete Payroll Processing
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Finalize payroll with all calculations and MTD results integrated.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">

            <Separator />

            {mtdResults.length > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-2 text-green-800 mb-2">
                  <CheckCircle className="h-4 w-4" />
                  <span className="font-medium">MTD Results from Python Server</span>
                </div>
                <div className="space-y-2">
                  {mtdResults.map((result, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span>{result.employee_name}</span>
                      <span className="font-medium">RM {(result.total_mtd || 0).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Enhanced EPF Calculation for Bonus</h4>
                  <p className="text-sm text-muted-foreground">
                    Use enhanced EPF eligibility checking for bonus calculations
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="enhanced-epf"
                    checked={useEnhancedEpfForBonus}
                    onChange={(e) => setUseEnhancedEpfForBonus(e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="enhanced-epf" className="text-sm">
                    Enable Enhanced EPF
                  </label>
                </div>
              </div>

              <Button 
                onClick={handleFinalCalculation}
                disabled={isCalculating || mtdResults.length === 0}
                className="w-full"
              >
                {isCalculating ? 'Calculating...' : 'Complete Payroll Calculation'}
              </Button>

              {mtdResults.length === 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-yellow-800">
                    <AlertCircle className="h-4 w-4" />
                    <span className="font-medium">MTD calculation required</span>
                  </div>
                  <p className="text-sm text-yellow-700 mt-1">
                    Please complete MTD calculation before proceeding to final payroll calculation.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
};
