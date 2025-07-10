
import { useState } from "react";
import { Employee, AllowanceType, PayrollEntry } from "@/types/payroll";
import { AppUser } from "@/types/user";
import { PayrollCalculationEngine } from "./PayrollCalculationEngine";
import { PayrollPreviewTable } from "./PayrollPreviewTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useEmployees } from "@/hooks/useEmployees";
import { useCompanyData } from "@/hooks/useCompanyData";

interface PayrollProcessingFlowProps {
  user: AppUser;
  onComplete?: (entries: PayrollEntry[]) => void;
}

export const PayrollProcessingFlow = ({
  user,
  onComplete
}: PayrollProcessingFlowProps) => {
  const [currentStep, setCurrentStep] = useState<'calculation' | 'preview'>('calculation');
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntry[]>([]);
  
  const { currentCompany } = useCompanyData();
  const { employees } = useEmployees(currentCompany?.id);

  console.log('🔍 PayrollProcessingFlow render - Step:', currentStep, 'Entries:', payrollEntries.length);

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

  const handleCalculationComplete = (entries: PayrollEntry[]) => {
    console.log('✅ Calculation completed with', entries.length, 'entries');
    setPayrollEntries(entries);
    setCurrentStep('preview');
  };

  const handleBackToCalculation = () => {
    setCurrentStep('calculation');
  };

  const handleFinalComplete = () => {
    console.log('🏁 Final completion with', payrollEntries.length, 'entries');
    onComplete?.(payrollEntries);
  };

  if (currentStep === 'preview') {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={handleBackToCalculation}>
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                Payroll Preview & Review
              </CardTitle>
              <Button onClick={handleFinalComplete}>
                Complete Payroll
              </Button>
            </div>
          </CardHeader>
        </Card>
        
        <PayrollPreviewTable
          entries={payrollEntries}
          onEntriesUpdate={setPayrollEntries}
          allowEditing={true}
          employees={employees}
        />
      </div>
    );
  }

  return (
    <PayrollCalculationEngine
      employees={employees}
      allowanceTypes={allowanceTypes}
      onCalculationComplete={handleCalculationComplete}
    />
  );
};
