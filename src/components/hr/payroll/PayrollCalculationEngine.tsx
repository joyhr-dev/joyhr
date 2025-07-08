
import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Employee, AllowanceType, PayrollEntry } from "@/types/payroll";
import { usePayrollData } from "@/hooks/usePayrollData";
import { EmployeePayrollForm } from "./components/EmployeePayrollForm";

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

  const handleCalculate = async () => {
    console.log('Starting payroll calculation...');
    
    try {
      const entries = calculateAllPayroll();
      console.log('Calculation completed successfully', entries);
      onCalculationComplete(entries);
    } catch (error) {
      console.error('Error in payroll calculation:', error);
    }
  };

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
              onClick={handleCalculate} 
              disabled={isCalculating || employeeData.length === 0}
              size="lg"
            >
              {isCalculating ? 'Calculating...' : 'Calculate Payroll'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
