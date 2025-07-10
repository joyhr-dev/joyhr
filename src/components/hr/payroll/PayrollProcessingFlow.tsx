
import { useState } from "react";
import { Employee, AllowanceType, PayrollEntry } from "@/types/payroll";
import { PayrollCalculationEngine } from "./PayrollCalculationEngine";
import { PayrollPreviewTable } from "./PayrollPreviewTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface PayrollProcessingFlowProps {
  employees: Employee[];
  allowanceTypes: AllowanceType[];
  onComplete?: (entries: PayrollEntry[]) => void;
}

export const PayrollProcessingFlow = ({
  employees,
  allowanceTypes,
  onComplete
}: PayrollProcessingFlowProps) => {
  const [currentStep, setCurrentStep] = useState<'calculation' | 'preview'>('calculation');
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntry[]>([]);

  console.log('🔍 PayrollProcessingFlow render - Step:', currentStep, 'Entries:', payrollEntries.length);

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
