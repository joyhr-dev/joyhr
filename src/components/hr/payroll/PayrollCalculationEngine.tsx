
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
      let finalEntries: PayrollEntry[] = [];
      
      // If we have updated entries from Enhanced EPF step, use them
      if (updatedEntries.length > 0) {
        console.log('📋 Processing Enhanced EPF selections...');
        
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
      } else {
        // If no entries from Enhanced EPF step, use preliminary entries or recalculate
        console.log('⚠️ No entries from Enhanced EPF step, using preliminary entries or recalculating...');
        
        if (preliminaryEntries.length > 0) {
          finalEntries = preliminaryEntries;
        } else {
          // Last resort: recalculate from scratch
          console.log('🔄 Recalculating from employeeData as fallback...');
          finalEntries = await calculateAllPayroll(false);
        }
      }
      
      console.log('🏁 Final entries ready for preview:', finalEntries);
      console.log('📊 Calling onCalculationComplete with', finalEntries.length, 'entries');
      
      // Ensure we have valid entries before calling completion
      if (finalEntries.length > 0) {
        onCalculationComplete(finalEntries);
      } else {
        console.error('❌ No final entries to display');
        // Try one more recalculation
        const fallbackEntries = await calculateAllPayroll(false);
        onCalculationComplete(fallbackEntries);
      }
      
    } catch (error) {
      console.error('❌ Error in final EPF calculation:', error);
      // Fallback: use the updated entries as-is or recalculate basic payroll
      if (updatedEntries.length > 0) {
        console.log('🔧 Using updated entries as fallback');
        onCalculationComplete(updatedEntries);
      } else if (preliminaryEntries.length > 0) {
        console.log('🔧 Using preliminary entries as fallback');
        onCalculationComplete(preliminaryEntries);
      } else {
        try {
          console.log('🔧 Final fallback: recalculating basic payroll');
          const fallbackEntries = await calculateAllPayroll(false);
          onCalculationComplete(fallbackEntries);
        } catch (fallbackError) {
          console.error('❌ All fallback calculations failed:', fallbackError);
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
              {isCalculating ? 'Calculating...' : 'Continue to Enhanced EPF'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
