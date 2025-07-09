
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, Users, Calculator, FileText, Zap } from "lucide-react";

export type ProcessingStep = 'create' | 'select' | 'calculate' | 'preview' | 'process';

interface PayrollProgressStepsProps {
  currentStep: ProcessingStep;
  payrollRunId?: string;
  selectedEmployeesCount?: number;
  payrollEntriesCount?: number;
}

export const PayrollProgressSteps = ({
  currentStep,
  payrollRunId,
  selectedEmployeesCount = 0,
  payrollEntriesCount = 0
}: PayrollProgressStepsProps) => {
  const steps = [
    {
      id: 'create',
      title: 'Create Payroll Run',
      description: 'Set up payroll period and details',
      icon: FileText,
      status: getStepStatus('create', currentStep)
    },
    {
      id: 'select',
      title: 'Select Employees',
      description: `${selectedEmployeesCount} employees selected`,
      icon: Users,
      status: getStepStatus('select', currentStep)
    },
    {
      id: 'calculate',
      title: 'Enhanced EPF Contributions',
      description: 'Configure enhanced EPF calculations',
      icon: Zap,
      status: getStepStatus('calculate', currentStep)
    },
    {
      id: 'preview',
      title: 'Preview & Review',
      description: `${payrollEntriesCount} entries calculated`,
      icon: Calculator,
      status: getStepStatus('preview', currentStep)
    },
    {
      id: 'process',
      title: 'Process Payroll',
      description: 'Finalize and save payroll',
      icon: CheckCircle,
      status: getStepStatus('process', currentStep)
    }
  ];

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = step.status === 'active';
            const isCompleted = step.status === 'completed';
            const isPending = step.status === 'pending';

            return (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`
                    flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all
                    ${isCompleted 
                      ? 'bg-green-100 border-green-500 text-green-600' 
                      : isActive 
                        ? 'bg-blue-100 border-blue-500 text-blue-600' 
                        : 'bg-gray-100 border-gray-300 text-gray-400'
                    }
                  `}>
                    {isCompleted ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : isActive ? (
                      <Clock className="w-6 h-6 animate-pulse" />
                    ) : (
                      <Icon className="w-6 h-6" />
                    )}
                  </div>
                  
                  <div className="mt-2 text-center">
                    <h3 className={`text-sm font-medium ${
                      isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      {step.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">{step.description}</p>
                    
                    {isActive && (
                      <Badge variant="secondary" className="mt-1">
                        Current
                      </Badge>
                    )}
                  </div>
                </div>
                
                {index < steps.length - 1 && (
                  <div className={`
                    flex-1 h-0.5 mx-4 transition-all
                    ${isCompleted ? 'bg-green-300' : 'bg-gray-200'}
                  `} />
                )}
              </div>
            );
          })}
        </div>

        {payrollRunId && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700">
              <span className="font-medium">Payroll Run ID:</span> {payrollRunId}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

function getStepStatus(stepId: string, currentStep: ProcessingStep): 'completed' | 'active' | 'pending' {
  const stepOrder = ['create', 'select', 'calculate', 'preview', 'process'];
  const currentIndex = stepOrder.indexOf(currentStep);
  const stepIndex = stepOrder.indexOf(stepId);
  
  if (stepIndex < currentIndex) return 'completed';
  if (stepIndex === currentIndex) return 'active';
  return 'pending';
}
