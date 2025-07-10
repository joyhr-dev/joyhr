
import { useState } from "react";
import { Employee, AllowanceType, PayrollEntry, PayrollRun } from "@/types/payroll";
import { AppUser } from "@/types/user";
import { PayrollCalculationEngine } from "./PayrollCalculationEngine";
import { PayrollPreviewTable } from "./PayrollPreviewTable";
import { PayrollRunCreation } from "./PayrollRunCreation";
import { EmployeeSelectionGrid } from "./EmployeeSelectionGrid";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEmployeeData } from "@/hooks/useEmployeeData";
import { useCompanyData } from "@/hooks/useCompanyData";

interface PayrollProcessingFlowProps {
  user: AppUser;
  onComplete?: (entries: PayrollEntry[]) => void;
}

type FlowStep = 'run-creation' | 'employee-selection' | 'calculation' | 'preview';

export const PayrollProcessingFlow = ({
  user,
  onComplete
}: PayrollProcessingFlowProps) => {
  const [currentStep, setCurrentStep] = useState<FlowStep>('run-creation');
  const [payrollRunId, setPayrollRunId] = useState<string>('');
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntry[]>([]);
  const [availableEmployees, setAvailableEmployees] = useState<Employee[]>([]);
  
  const { currentCompany } = useCompanyData();
  const { employees } = useEmployeeData();

  console.log('🔍 PayrollProcessingFlow render - Step:', currentStep, 'Selected employees:', selectedEmployees.length);

  // Mock allowance types for now - this should come from the database
  const allowanceTypes: AllowanceType[] = [
    {
      id: '1',
      name: 'Transport Allowance',
      is_taxable: false,
      include_in_epf: false,
      include_in_socso: false,
      include_in_eis: false,
      include_in_hrdc: false
    },
    {
      id: '2',
      name: 'Meal Allowance',
      is_taxable: true,
      include_in_epf: true,
      include_in_socso: true,
      include_in_eis: true,
      include_in_hrdc: true
    }
  ];

  const handleRunCreated = (runId: string) => {
    console.log('📋 Payroll run created:', runId);
    setPayrollRunId(runId);
    setCurrentStep('employee-selection');
  };

  const handleEmployeesLoaded = (loadedEmployees: Employee[]) => {
    setAvailableEmployees(loadedEmployees);
  };

  const handleEmployeeSelectionComplete = () => {
    if (selectedEmployees.length === 0) {
      console.warn('⚠️ No employees selected');
      return;
    }
    console.log('👥 Employee selection completed:', selectedEmployees.length, 'employees');
    setCurrentStep('calculation');
  };

  const handleCalculationComplete = (entries: PayrollEntry[]) => {
    console.log('✅ Calculation completed with', entries.length, 'entries');
    setPayrollEntries(entries);
    setCurrentStep('preview');
  };

  const handleBackToEmployeeSelection = () => {
    setCurrentStep('employee-selection');
  };

  const handleBackToCalculation = () => {
    setCurrentStep('calculation');
  };

  const handleFinalComplete = () => {
    console.log('🏁 Final completion with', payrollEntries.length, 'entries');
    onComplete?.(payrollEntries);
  };

  // Get selected employee objects
  const selectedEmployeeObjects = availableEmployees.filter(emp => 
    selectedEmployees.includes(emp.id)
  );

  if (currentStep === 'run-creation') {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Step 1: Create Payroll Run</CardTitle>
          </CardHeader>
        </Card>
        
        <PayrollRunCreation
          companyId={currentCompany?.id || ''}
          onRunCreated={handleRunCreated}
        />
      </div>
    );
  }

  if (currentStep === 'employee-selection') {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Step 2: Select Employees</CardTitle>
              <div className="flex space-x-2">
                <Button variant="outline" onClick={() => setCurrentStep('run-creation')}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Run Creation
                </Button>
                <Button 
                  onClick={handleEmployeeSelectionComplete}
                  disabled={selectedEmployees.length === 0}
                >
                  Continue to Calculation
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>
        
        <EmployeeSelectionGrid
          companyId={currentCompany?.id || ''}
          selectedEmployees={selectedEmployees}
          onSelectionChange={setSelectedEmployees}
          onEmployeesLoaded={handleEmployeesLoaded}
        />
      </div>
    );
  }

  if (currentStep === 'calculation') {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Step 3: Calculate Payroll</CardTitle>
              <Button variant="outline" onClick={handleBackToEmployeeSelection}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Employee Selection
              </Button>
            </div>
          </CardHeader>
        </Card>

        <PayrollCalculationEngine
          employees={selectedEmployeeObjects}
          allowanceTypes={allowanceTypes}
          onCalculationComplete={handleCalculationComplete}
        />
      </div>
    );
  }

  if (currentStep === 'preview') {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Step 4: Review & Complete Payroll</CardTitle>
              <div className="flex space-x-2">
                <Button variant="outline" onClick={handleBackToCalculation}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Calculation
                </Button>
                <Button onClick={handleFinalComplete}>
                  Complete Payroll
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>
        
        <PayrollPreviewTable
          entries={payrollEntries}
          onEntriesUpdate={setPayrollEntries}
          allowEditing={true}
          employees={selectedEmployeeObjects}
        />
      </div>
    );
  }

  return null;
};
