
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight, Users, Calculator, FileText, CheckCircle } from 'lucide-react';
import { PayrollRunCreation, PayrollRunOptions } from './PayrollRunCreation';
import { EmployeeSelectionGrid } from './EmployeeSelectionGrid';
import { PayrollCalculationEngine } from './PayrollCalculationEngine';
import { PayrollPreviewTable } from './PayrollPreviewTable';
import { PayrollProgressBar } from './PayrollProgressBar';
import { useCompanyData } from '@/hooks/useCompanyData';
import { useEmployeeData } from '@/hooks/useEmployeeData';
import { Employee, PayrollEntry } from '@/types/payroll';
import { AppUser } from '@/types/user';
import { DatabaseConnectionTest } from './DatabaseConnectionTest';

type FlowStep = 'run-creation' | 'employee-selection' | 'calculation' | 'preview' | 'review' | 'connection-test';

interface AllowanceType {
  id: string;
  name: string;
  is_taxable: boolean;
  include_in_epf: boolean;
  include_in_socso: boolean;
  include_in_eis: boolean;
  include_in_hrdc: boolean;
}

interface PayrollProcessingFlowProps {
  user: AppUser;
  onComplete?: (entries: PayrollEntry[]) => void;
}

export const PayrollProcessingFlow = ({
  user,
  onComplete
}: PayrollProcessingFlowProps) => {
  const [currentStep, setCurrentStep] = useState<FlowStep>('run-creation');
  const [payrollRunId, setPayrollRunId] = useState<string>('');
  const [payrollEndDate, setPayrollEndDate] = useState<string>('');
  const [selectedPayrollMonth, setSelectedPayrollMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedPayrollYear, setSelectedPayrollYear] = useState<number>(new Date().getFullYear());
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntry[]>([]);
  const [availableEmployees, setAvailableEmployees] = useState<Employee[]>([]);
  // All options now default to true
  const [payrollOptions, setPayrollOptions] = useState<PayrollRunOptions>({
    includeIncentives: true,
    includeOvertime: true,
    includeAdditionalSalary: true,
    includeBonus: true,
    includeClaims: true,
    includeAllowances: true,
    includeLeave: true, // Combined paid & unpaid
    includeDeductions: true
  });
  const [additionalPaymentsData, setAdditionalPaymentsData] = useState<Record<string, any>>({});
  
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

  const handleRunCreated = (runId: string, selectedMonth: number, selectedYear: number, options: PayrollRunOptions) => {
    console.log('📋 Payroll run created:', runId);
    console.log('💰 Payment options:', options);
    setPayrollRunId(runId);
    setSelectedPayrollMonth(selectedMonth);
    setSelectedPayrollYear(selectedYear);
    setPayrollOptions(options);
    
    // Calculate pay period end date for display purposes
    const payPeriodEnd = new Date(selectedYear, selectedMonth, 0).toISOString().split('T')[0];
    setPayrollEndDate(payPeriodEnd);
    
    console.log('📅 Payroll period set to:', selectedMonth, selectedYear);
    console.log('📅 Payroll end date set to:', payPeriodEnd);
    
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
    console.log('📋 Available employees:', availableEmployees.length);
    console.log('🔍 Selected employee IDs:', selectedEmployees);
    console.log('🎯 Payroll options:', payrollOptions);
    
    // Always go to calculation step - additional payments are now integrated there
    setCurrentStep('calculation');
  };

  const handleCalculationComplete = (entries: PayrollEntry[]) => {
    console.log('✅ Calculation completed with', entries.length, 'entries');
    console.log('🔍 Sample entries MTD values:', entries.slice(0, 3).map(entry => ({
      employee: entry.employee_name,
      mtd: entry.statutory_deductions.mtd,
      has_python_response: !!entry.python_response,
              python_mtd_final: entry.python_response?.final_mtd,
      net_pay: entry.net_pay
    })));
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
            <p className="text-sm text-muted-foreground">
              Set up a new payroll run by defining the pay period and run details
            </p>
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
        {/* Progress Bar */}
        <PayrollProgressBar
          currentStep={2}
          totalSteps={4}
          stepLabels={['Create Run', 'Select Employees', 'Calculate Payroll', 'Review & Submit']}
        />
        
        {/* Standardized Navigation Header */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button variant="outline" onClick={() => setCurrentStep('run-creation')}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <Badge variant="secondary">Step 2 of 4</Badge>
                <span className="text-sm font-medium">Select Employees</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline">
                  {selectedEmployees.length} employee{selectedEmployees.length !== 1 ? 's' : ''} selected
                </Badge>
                <Button 
                  onClick={handleEmployeeSelectionComplete}
                  disabled={selectedEmployees.length === 0}
                >
                  Continue to Calculation
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Choose Employees</CardTitle>
            <p className="text-sm text-muted-foreground">
              Select which employees to include in this payroll run
            </p>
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

  if (currentStep === 'connection-test') {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Database Connection Test</CardTitle>
            <p className="text-sm text-muted-foreground">
              Test your database connection to diagnose any issues
            </p>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => setCurrentStep('employee-selection')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Employee Selection
            </Button>
          </CardContent>
        </Card>
        
        <DatabaseConnectionTest />
      </div>
    );
  }

  if (currentStep === 'calculation') {
    return (
      <div className="space-y-6">
        {/* Progress Bar */}
        <PayrollProgressBar
          currentStep={3}
          totalSteps={4}
          stepLabels={['Create Run', 'Select Employees', 'Calculate Payroll', 'Review & Submit']}
        />

        <PayrollCalculationEngine
          employees={selectedEmployeeObjects}
          allowanceTypes={allowanceTypes}
          payrollEndDate={payrollEndDate}
          selectedPayrollMonth={selectedPayrollMonth}
          selectedPayrollYear={selectedPayrollYear}
          payrollOptions={payrollOptions}
          onCalculationComplete={handleCalculationComplete}
        />
      </div>
    );
  }

  if (currentStep === 'preview') {
    return (
      <div className="space-y-6">
        {/* Progress Bar */}
        <PayrollProgressBar
          currentStep={4}
          totalSteps={4}
          stepLabels={['Create Run', 'Select Employees', 'Calculate Payroll', 'Review & Submit']}
        />
        
        {/* Content */}
        
        <Card>
          <CardHeader>
            <CardTitle>Payroll Summary</CardTitle>
            <p className="text-sm text-muted-foreground">
              Review calculated payroll entries and make final adjustments before completion
            </p>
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
