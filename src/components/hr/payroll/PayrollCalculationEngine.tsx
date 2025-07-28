import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calculator, Users, TrendingUp, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { usePayrollData } from '@/hooks/usePayrollData';
import { Employee, AllowanceType, PayrollEntry } from '@/types/payroll';
import { EmployeePayrollForm } from './components/EmployeePayrollForm';
import { PayrollMTDCalculator } from './PayrollMTDCalculator';

interface PayrollCalculationEngineProps {
  employees: Employee[];
  allowanceTypes: AllowanceType[];
  payrollEndDate?: string; // Add payroll end date prop
  onCalculationComplete: (entries: PayrollEntry[]) => void;
}

export const PayrollCalculationEngine: React.FC<PayrollCalculationEngineProps> = ({
  employees,
  allowanceTypes,
  payrollEndDate,
  onCalculationComplete
}) => {
  const [currentStep, setCurrentStep] = useState<'data-entry' | 'mtd-calculation' | 'final-calculation'>('data-entry');
  const [useEnhancedEpfForBonus, setUseEnhancedEpfForBonus] = useState(false);
  const [mtdResults, setMtdResults] = useState<any[]>([]);
  const [isDataEntryComplete, setIsDataEntryComplete] = useState(false);
  const [isMtdCalculationComplete, setIsMtdCalculationComplete] = useState(false);
  
  // Add payroll end date state - this should come from payroll run creation
  const [payrollEndDate, setPayrollEndDate] = useState<string>('');
  
  const { toast } = useToast();

  const {
    employeeData,
    payrollEntries,
    isCalculating,
    initializeEmployeeData,
    updateEmployeeField,
    updateEmployeeAllowance,
    updateEmployeeDeduction,
    calculateAllPayroll
  } = usePayrollData();

  // Initialize employee data only once when employees change
  useEffect(() => {
    if (employees.length > 0 && employeeData.length === 0) {
      console.log('🚀 Initializing payroll data for', employees.length, 'employees');
      initializeEmployeeData(employees);
    }
  }, [employees, employeeData.length, initializeEmployeeData]);

  // Set payroll end date - this should be passed from the parent component
  useEffect(() => {
    if (!payrollEndDate) {
      // For now, set it to the end of current month as fallback
      const today = new Date();
      const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      setPayrollEndDate(lastDay.toISOString().split('T')[0]);
      console.log('📅 Set fallback payroll end date to:', lastDay.toISOString().split('T')[0]);
    }
  }, [payrollEndDate]);

  const handleDataEntryComplete = useCallback(() => {
    console.log('📋 Data entry completed, moving to MTD calculation');
    setIsDataEntryComplete(true);
    setCurrentStep('mtd-calculation');
  }, []);

  const handleMTDCalculationComplete = useCallback((results: any[]) => {
    console.log('💰 MTD calculation completed with', results.length, 'results');
    setMtdResults(results);
    setIsMtdCalculationComplete(true);
    setCurrentStep('final-calculation');
  }, []);

  const handleFinalCalculation = async () => {
    console.log('🔧 Starting final payroll calculation with MTD integration');
    
    try {
      // Calculate payroll entries first
      const entries = await calculateAllPayroll(useEnhancedEpfForBonus);
      
      // Integrate MTD results with payroll entries
      const entriesWithMTD = entries.map(entry => {
        const mtdResult = mtdResults.find(r => r.employee_id === entry.employee_id);
        if (mtdResult) {
          console.log(`🔄 Integrating MTD for ${entry.employee_name}: RM ${mtdResult.total_mtd}`);
          return {
            ...entry,
            statutory_deductions: {
              ...entry.statutory_deductions,
              mtd: mtdResult.total_mtd || 0
            },
            // Recalculate net pay with updated MTD
            net_pay: entry.gross_pay - (
              entry.statutory_deductions.epf + 
              entry.statutory_deductions.socso + 
              entry.statutory_deductions.eis + 
              (mtdResult.total_mtd || 0) +
              Object.values(entry.deductions || {}).reduce((sum, val) => sum + (Number(val) || 0), 0)
            )
          };
        }
        return entry;
      });

      console.log('✅ Final payroll calculation completed with MTD integration');
      onCalculationComplete(entriesWithMTD);
      
      toast({
        title: "Payroll Calculation Complete",
        description: `Successfully calculated payroll for ${entriesWithMTD.length} employees with Python MTD calculations.`,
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

  const handleBackToDataEntry = () => {
    setCurrentStep('data-entry');
    setIsDataEntryComplete(false);
  };

  const handleBackToMTD = () => {
    setCurrentStep('mtd-calculation');
    setIsMtdCalculationComplete(false);
  };

  if (currentStep === 'data-entry') {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Payroll Data Entry
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Enter payroll details for each employee. Tax settings are automatically loaded from permanent employee records.
            </p>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {employees.length} employees
                  </span>
                </div>
                <Badge variant="outline" className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  Tax settings from employee records
                </Badge>
                {payrollEndDate && (
                  <Badge variant="outline" className="text-xs">
                    Period ends: {payrollEndDate}
                  </Badge>
                )}
              </div>
              <Button 
                onClick={handleDataEntryComplete}
                disabled={employeeData.length === 0}
              >
                Continue to MTD Calculation
              </Button>
            </div>
            
            <div className="space-y-4">
              {employeeData.map((data) => (
                <EmployeePayrollForm
                  key={data.employee.id}
                  employee={data.employee}
                  allowanceTypes={allowanceTypes}
                  commission={data.commission}
                  bonus={data.bonus}
                  overtimeAmount={data.overtime_amount}
                  allowances={data.allowances}
                  deductions={data.deductions}
                  onCommissionChange={(value) => updateEmployeeField(data.employee.id, 'commission', value)}
                  onBonusChange={(value) => updateEmployeeField(data.employee.id, 'bonus', value)}
                  onOvertimeChange={(value) => updateEmployeeField(data.employee.id, 'overtime_amount', value)}
                  onAllowanceChange={(type, value) => updateEmployeeAllowance(data.employee.id, type, value)}
                  onDeductionChange={(type, value) => updateEmployeeDeduction(data.employee.id, type, value)}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (currentStep === 'mtd-calculation') {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Enhanced MTD Calculation
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Calculate comprehensive MTD using payroll period-based months remaining and employee tax settings.
            </p>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <Button variant="outline" onClick={handleBackToDataEntry}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Data Entry
              </Button>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-sm">
                  Period ends: {payrollEndDate}
                </Badge>
                <div className="text-sm text-muted-foreground">
                  Using payroll period for accurate calculation
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <PayrollMTDCalculator
          employees={employees}
          payrollEndDate={payrollEndDate}
          onMTDCalculated={handleMTDCalculationComplete}
        />
      </div>
    );
  }

  if (currentStep === 'final-calculation') {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Final Payroll Calculation
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Complete the payroll calculation with MTD results from Python server integrated.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Button variant="outline" onClick={handleBackToMTD}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to MTD Calculation
              </Button>
              <div className="flex items-center gap-4">
                <Badge variant="secondary">
                  {employees.length} employees
                </Badge>
                <Badge variant="secondary">
                  {mtdResults.length} MTD calculations
                </Badge>
              </div>
            </div>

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
