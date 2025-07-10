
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
    console.log('🚀 Starting preliminary payroll calculation for Enhanced EPF step...');
    
    try {
      // Calculate preliminary entries without enhanced EPF
      const entries = await calculateAllPayroll(false);
      console.log('✅ Preliminary calculation completed:', entries);
      
      // Store preliminary entries
      setPreliminaryEntries(entries);
      
      // Transition to Enhanced EPF step
      console.log('🔄 Transitioning to Enhanced EPF step...');
      setCurrentStep('enhanced-epf');
      
    } catch (error) {
      console.error('❌ Error in preliminary payroll calculation:', error);
      // If calculation fails, still proceed to enhanced EPF step with empty entries
      console.log('⚠️ Proceeding to Enhanced EPF step despite calculation error');
      setPreliminaryEntries([]);
      setCurrentStep('enhanced-epf');
    }
  };

  const handleEnhancedEpfSelectionComplete = async (updatedEntries: PayrollEntry[]) => {
    console.log('🎯 Enhanced EPF selection completed with entries:', updatedEntries);
    
    setCurrentStep('calculating');
    
    try {
      // If we have updated entries, process them for enhanced EPF
      if (updatedEntries.length > 0) {
        const finalEntries: PayrollEntry[] = [];
        
        for (const entry of updatedEntries) {
          if (entry.useEnhancedEpfForBonus) {
            console.log(`💫 Recalculating with Enhanced EPF for employee: ${entry.employee_name}`);
            
            // Find the employee data to recalculate with enhanced EPF
            const employeeData = employees.find(emp => emp.id === entry.employee_id);
            
            if (employeeData) {
              try {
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
              } catch (calcError) {
                console.error(`❌ Error recalculating EPF for employee ${entry.employee_name}:`, calcError);
                // Use original entry if recalculation fails
                finalEntries.push(entry);
              }
            } else {
              finalEntries.push(entry);
            }
          } else {
            finalEntries.push(entry);
          }
        }
        
        console.log('🏁 Final calculation complete, calling onCalculationComplete');
        onCalculationComplete(finalEntries);
      } else {
        // If no entries, try to recalculate from scratch
        console.log('🔄 No entries provided, recalculating from employeeData...');
        const freshEntries = await calculateAllPayroll(false);
        onCalculationComplete(freshEntries);
      }
      
    } catch (error) {
      console.error('❌ Error in final EPF calculation:', error);
      // Fallback: use the updated entries as-is or recalculate basic payroll
      if (updatedEntries.length > 0) {
        onCalculationComplete(updatedEntries);
      } else {
        try {
          const fallbackEntries = await calculateAllPayroll(false);
          onCalculationComplete(fallbackEntries);
        } catch (fallbackError) {
          console.error('❌ Fallback calculation also failed:', fallbackError);
          onCalculationComplete([]);
        }
      }
    }
  };

  const handleBackToForm = () => {
    console.log('🔙 Going back to form step');
    setCurrentStep('form');
    setPreliminaryEntries([]);
  };

  // Debug current step
  console.log('🔍 Current step:', currentStep);
  console.log('📋 Preliminary entries count:', preliminaryEntries.length);
  console.log('👥 Employee data count:', employeeData.length);

  if (currentStep === 'enhanced-epf') {
    console.log('🎨 Rendering EnhancedEpfContributionsStep');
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
