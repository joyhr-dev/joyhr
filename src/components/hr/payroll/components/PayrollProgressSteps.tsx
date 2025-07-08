
import { CheckCircle, Clock, AlertTriangle, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export type ProcessingStep = 'create' | 'select' | 'calculate' | 'preview' | 'process';

interface PayrollProgressStepsProps {
  currentStep: ProcessingStep;
  payrollRunId?: string;
  selectedEmployeesCount: number;
  payrollEntriesCount: number;
}

export const PayrollProgressSteps = ({ 
  currentStep, 
  payrollRunId, 
  selectedEmployeesCount, 
  payrollEntriesCount 
}: PayrollProgressStepsProps) => {
  const steps = [
    { 
      key: 'create', 
      label: 'Create Run', 
      icon: Clock, 
      status: currentStep === 'create' ? 'current' : payrollRunId ? 'completed' : 'pending' 
    },
    { 
      key: 'select', 
      label: 'Select Employees', 
      icon: Clock, 
      status: currentStep === 'select' ? 'current' : selectedEmployeesCount > 0 ? 'completed' : 'pending' 
    },
    { 
      key: 'calculate', 
      label: 'Calculate', 
      icon: Clock, 
      status: currentStep === 'calculate' ? 'current' : payrollEntriesCount > 0 ? 'completed' : 'pending' 
    },
    { 
      key: 'preview', 
      label: 'Preview & Adjust', 
      icon: Clock, 
      status: currentStep === 'preview' ? 'current' : 'pending' 
    },
    { 
      key: 'process', 
      label: 'Process', 
      icon: Clock, 
      status: currentStep === 'process' ? 'current' : 'pending' 
    }
  ];

  const getStepIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'current': return Clock;
      default: return AlertTriangle;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payroll Processing Flow</CardTitle>
        <CardDescription>Complete payroll processing workflow</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center justify-between">
          {steps.map((step, index) => {
            const Icon = getStepIcon(step.status);
            return (
              <div key={step.key} className="flex items-center">
                <div className={`flex items-center space-x-2 p-2 rounded-lg ${
                  step.status === 'current' ? 'bg-blue-100 text-blue-700' :
                  step.status === 'completed' ? 'bg-green-100 text-green-700' :
                  'bg-gray-100 text-gray-500'
                }`}>
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{step.label}</span>
                </div>
                {index < steps.length - 1 && (
                  <ArrowRight className="w-4 h-4 mx-2 text-gray-400" />
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
