
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Employee, AllowanceType, PayrollEntry } from "@/types/payroll";
import { usePayrollData } from "@/hooks/usePayrollData";
import { EmployeePayrollForm } from "./components/EmployeePayrollForm";
import { EnhancedEpfContributionsStep } from "./components/EnhancedEpfContributionsStep";

interface PayrollCalculationEngineProps {
  employees: Employee[];
  allowanceTypes: AllowanceType[];
  onCalculationComplete: (entries: PayrollEntry[]) => void;
}

export const PayrollCalculationEngine = ({ 
  employees, 
  allowanceTypes, 
  onCalculationComplete 
}: PayrollCalculationEngineProps) => {
  const [currentStep, setCurrentStep] = useState<'form' | 'enhanced-epf' | 'calculating'>('form');
  const [preliminaryEntries, setPreliminaryEntries] = useState<PayrollEntry[]>([]);
  
  const {
    employeeData,
    isCalculating,
    initializeEmployeeData,
    updateEmployeeField,
    updateEmployeeAllowance,
    updateEmployeeDeduction,
    calculateAllPayroll
  } = usePayrollData();

  useEffect(() => {
    initializeEmployeeData(employees);
  }, [employees, initializeEmployeeData]);

  const handleInitialCalculate = async () => {
    console.log('Starting preliminary payroll calculation...');
    
    try {
      const entries = await calculateAllPayroll();
      console.log('Preliminary calculation completed', entries);
      setPreliminaryEntries(entries);
      setCurrentStep('enhanced-epf');
    } catch (error) {
      console.error('Error in preliminary payroll calculation:', error);
    }
  };

  const handleEnhancedEpfSelectionComplete = async (updatedEntries: PayrollEntry[]) => {
    console.log('Enhanced EPF selection completed', updatedEntries);
    
    setCurrentStep('calculating');
    
    try {
      // Recalculate with enhanced EPF flags for selected employees
      const finalEntries: PayrollEntry[] = [];
      
      for (const entry of updatedEntries) {
        if (entry.useEnhancedEpfForBonus) {
          // Find the employee data to recalculate with enhanced EPF
          const employeeData = employees.find(emp => emp.id === entry.employee_id);
          
          if (employeeData) {
            // Recalculate with enhanced EPF
            const { calculatePayroll } = await import('@/utils/payroll-calculations');
            
            const calculation = await calculatePayroll({
              basicSalary: entry.basic_salary,
              commission: entry.commission,
              bonus: entry.bonus,
              overtimeAmount: entry.overtime_amount,
              allowances: entry.allowances,
              deductions: entry.deductions,
              nationality: employeeData.nationality || 'Malaysian',
              dateOfBirth: employeeData.date_of_birth || '',
              epfRate: employeeData.epf_rate,
              eisRate: employeeData.eis_rate,
              hrdcRate: employeeData.hrdc_rate,
              socsoCategory: employeeData.socso_category,
              useEnhancedEpfForBonus: true,
              employeeId: employeeData.id
            });
            
            finalEntries.push({
              ...entry,
              statutory_deductions: calculation.statutoryDeductions,
              net_pay: calculation.netPay
            });
          } else {
            finalEntries.push(entry);
          }
        } else {
          finalEntries.push(entry);
        }
      }
      
      onCalculationComplete(finalEntries);
    } catch (error) {
      console.error('Error in final EPF calculation:', error);
      onCalculationComplete(updatedEntries);
    }
  };

  const handleBackToForm = () => {
    setCurrentStep('form');
    setPreliminaryEntries([]);
  };

  if (currentStep === 'enhanced-epf') {
    return (
      <EnhancedEpfContributionsStep
        entries={preliminaryEntries}
        onSelectionComplete={handleEnhancedEpfSelectionComplete}
        onBack={handleBackToForm}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payroll Calculation</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {employeeData.map((data) => (
            <EmployeePayrollForm
              key={data.employee.id}
              employee={data.employee}
              commission={data.commission}
              bonus={data.bonus}
              overtimeAmount={data.overtime_amount}
              allowances={data.allowances}
              deductions={data.deductions}
              allowanceTypes={allowanceTypes}
              onFieldChange={(field, value) => updateEmployeeField(data.employee.id, field, value)}
              onAllowanceChange={(type, value) => updateEmployeeAllowance(data.employee.id, type, value)}
              onDeductionChange={(type, value) => updateEmployeeDeduction(data.employee.id, type, value)}
            />
          ))}
          
          <div className="flex justify-end">
            <Button 
              onClick={handleInitialCalculate} 
              disabled={isCalculating || employeeData.length === 0}
              size="lg"
            >
              {isCalculating ? 'Calculating...' : 'Enhanced EPF Contributions'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
