
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calculator, Users, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { usePayrollData } from '@/hooks/usePayrollData';
import { Employee, AllowanceType, PayrollEntry } from '@/types/payroll';
import { EmployeePayrollForm } from './components/EmployeePayrollForm';
import { PayrollMTDCalculator } from './PayrollMTDCalculator';

interface PayrollCalculationEngineProps {
  employees: Employee[];
  allowanceTypes: AllowanceType[];
  onCalculationComplete: (entries: PayrollEntry[]) => void;
}

export const PayrollCalculationEngine: React.FC<PayrollCalculationEngineProps> = ({
  employees,
  allowanceTypes,
  onCalculationComplete
}) => {
  const [currentStep, setCurrentStep] = useState<'data-entry' | 'mtd-calculation' | 'final-calculation'>('data-entry');
  const [useEnhancedEpfForBonus, setUseEnhancedEpfForBonus] = useState(false);
  const [mtdResults, setMtdResults] = useState<any[]>([]);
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

  useEffect(() => {
    if (employees.length > 0) {
      console.log('🚀 Initializing payroll data for', employees.length, 'employees');
      initializeEmployeeData(employees);
      setCurrentStep('data-entry');
    }
  }, [employees, initializeEmployeeData]);

  const handleDataEntryComplete = () => {
    console.log('📋 Data entry completed, moving to MTD calculation');
    setCurrentStep('mtd-calculation');
  };

  const handleMTDCalculationComplete = (results: any[]) => {
    console.log('💰 MTD calculation completed with', results.length, 'results');
    setMtdResults(results);
    
    // Update employee data with MTD results
    const updatedEmployeeData = employeeData.map(data => {
      const mtdResult = results.find(r => r.employee_id === data.employee.id);
      if (mtdResult) {
        return {
          ...data,
          employee: {
            ...data.employee,
            ytd_mtd: mtdResult.ytd_mtd_should_be || 0,
            mtd_accumulated: mtdResult.total_mtd || 0,
            epf_accumulated_ytd: mtdResult.relief_breakdown?.epf_relief || 0,
            zakat_current_month: mtdResult.zakat_monthly || 0,
            zakat_accumulated_ytd: mtdResult.zakat_ytd || 0
          }
        };
      }
      return data;
    });

    setCurrentStep('final-calculation');
  };

  const handleFinalCalculation = async () => {
    console.log('🔧 Starting final payroll calculation');
    
    try {
      const entries = await calculateAllPayroll(useEnhancedEpfForBonus);
      
      // Merge MTD results with payroll entries
      const entriesWithMTD = entries.map(entry => {
        const mtdResult = mtdResults.find(r => r.employee_id === entry.employee_id);
        if (mtdResult) {
          return {
            ...entry,
            statutory_deductions: {
              ...entry.statutory_deductions,
              mtd: mtdResult.total_mtd || 0
            }
          };
        }
        return entry;
      });

      onCalculationComplete(entriesWithMTD);
      
      toast({
        title: "Payroll Calculation Complete",
        description: `Successfully calculated payroll for ${entriesWithMTD.length} employees with enhanced MTD calculations.`,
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

  const getStepIcon = (step: string, current: string) => {
    if (step === current) return <AlertCircle className="h-4 w-4 text-blue-600" />;
    const stepOrder = ['data-entry', 'mtd-calculation', 'final-calculation'];
    if (stepOrder.indexOf(step) < stepOrder.indexOf(current)) {
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    }
    return <div className="h-4 w-4 rounded-full border-2 border-gray-300" />;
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
              </div>
              <Button onClick={handleDataEntryComplete}>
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
            <CardTitle>Enhanced MTD Calculation</CardTitle>
            <p className="text-sm text-muted-foreground">
              Calculate comprehensive MTD using employee tax categories and settings from their permanent records.
            </p>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <Button variant="outline" onClick={() => setCurrentStep('data-entry')}>
                Back to Data Entry
              </Button>
              <div className="text-sm text-muted-foreground">
                Using permanent employee tax settings
              </div>
            </div>
          </CardContent>
        </Card>

        <PayrollMTDCalculator
          employees={employees}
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
            <CardTitle>Final Payroll Calculation</CardTitle>
            <p className="text-sm text-muted-foreground">
              Complete the payroll calculation with MTD results integrated.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Button variant="outline" onClick={() => setCurrentStep('mtd-calculation')}>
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
                disabled={isCalculating}
                className="w-full"
              >
                {isCalculating ? 'Calculating...' : 'Complete Payroll Calculation'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
};
