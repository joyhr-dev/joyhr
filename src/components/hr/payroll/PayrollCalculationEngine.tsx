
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
    calculateAllPayroll,
    updateEmployeeProperty
  } = usePayrollData();

  useEffect(() => {
    initializeEmployeeData(employees);
  }, [employees, initializeEmployeeData]);

  const handleInitialCalculate = async () => {
    console.log('🚀 Starting preliminary payroll calculation...');
    
    try {
      const entries = await calculateAllPayroll(false);
      console.log('✅ Preliminary calculation completed:', entries.length, 'entries');
      
      setPreliminaryEntries(entries);
      setCurrentStep('enhanced-epf');
      
    } catch (error) {
      console.error('❌ Error in preliminary payroll calculation:', error);
      // Still proceed to enhanced EPF step with empty entries
      setPreliminaryEntries([]);
      setCurrentStep('enhanced-epf');
    }
  };

  const handleEnhancedEpfSelectionComplete = async (updatedEntries: PayrollEntry[]) => {
    console.log('🎯 Enhanced EPF selection completed with entries:', updatedEntries.length);
    
    setCurrentStep('calculating');
    
    try {
      // Use the entries from Enhanced EPF step if available, otherwise use preliminary entries
      const finalEntries = updatedEntries.length > 0 ? updatedEntries : preliminaryEntries;
      
      if (finalEntries.length === 0) {
        console.log('⚠️ No entries available, recalculating from employee data...');
        const recalculatedEntries = await calculateAllPayroll(false);
        onCalculationComplete(recalculatedEntries);
      } else {
        console.log('✅ Using final entries for preview:', finalEntries.length);
        onCalculationComplete(finalEntries);
      }
      
    } catch (error) {
      console.error('❌ Error in final calculation:', error);
      // Final fallback
      try {
        const fallbackEntries = await calculateAllPayroll(false);
        onCalculationComplete(fallbackEntries);
      } catch (fallbackError) {
        console.error('❌ All calculations failed:', fallbackError);
        onCalculationComplete([]);
      }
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

  if (currentStep === 'calculating') {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Processing Payroll</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
              <p>Finalizing payroll calculations...</p>
            </div>
          </div>
        </CardContent>
      </Card>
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
              onEmployeeFieldChange={(field, value) => updateEmployeeProperty(data.employee.id, field, value)}
            />
          ))}
          
          <div className="flex justify-end">
            <Button 
              onClick={handleInitialCalculate} 
              disabled={isCalculating || employeeData.length === 0}
              size="lg"
            >
              {isCalculating ? 'Calculating...' : 'Continue to Enhanced EPF'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
