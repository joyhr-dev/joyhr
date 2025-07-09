
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Employee, AllowanceType, PayrollEntry } from "@/types/payroll";
import { usePayrollData } from "@/hooks/usePayrollData";
import { EmployeePayrollForm } from "./components/EmployeePayrollForm";
import { EpfBonusSelectionStep } from "./components/EpfBonusSelectionStep";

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
  const [currentStep, setCurrentStep] = useState<'form' | 'epf-bonus' | 'calculating'>('form');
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
      const entries = calculateAllPayroll();
      console.log('Preliminary calculation completed', entries);
      setPreliminaryEntries(entries);
      setCurrentStep('epf-bonus');
    } catch (error) {
      console.error('Error in preliminary payroll calculation:', error);
    }
  };

  const handleEpfBonusSelectionComplete = (updatedEntries: PayrollEntry[]) => {
    console.log('EPF bonus selection completed', updatedEntries);
    
    // Recalculate with enhanced EPF flags
    setCurrentStep('calculating');
    
    // Apply enhanced EPF calculation to selected employees
    const finalEntries = updatedEntries.map(entry => {
      if (entry.useEnhancedEpfForBonus) {
        // Recalculate EPF with enhanced rate
        const enhancedEpf = Math.ceil(entry.gross_pay * 0.13);
        const updatedStatutoryDeductions = {
          ...entry.statutory_deductions,
          epf: enhancedEpf
        };
        
        // Recalculate net pay
        const totalStatutoryDeductions = Object.values(updatedStatutoryDeductions).reduce((sum, val) => sum + val, 0);
        const totalOtherDeductions = Object.values(entry.deductions).reduce((sum, val) => sum + val, 0);
        const totalDeductions = totalStatutoryDeductions + totalOtherDeductions;
        const netPay = entry.gross_pay - totalDeductions;
        
        return {
          ...entry,
          statutory_deductions: updatedStatutoryDeductions,
          net_pay: netPay
        };
      }
      return entry;
    });
    
    onCalculationComplete(finalEntries);
  };

  const handleBackToForm = () => {
    setCurrentStep('form');
    setPreliminaryEntries([]);
  };

  if (currentStep === 'epf-bonus') {
    return (
      <EpfBonusSelectionStep
        entries={preliminaryEntries}
        onSelectionComplete={handleEpfBonusSelectionComplete}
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
              {isCalculating ? 'Calculating...' : 'Proceed to EPF Bonus Selection'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
