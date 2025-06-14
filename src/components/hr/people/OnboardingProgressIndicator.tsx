
import { Badge } from "@/components/ui/badge";
import { ChevronRight, CheckCircle } from "lucide-react";

interface OnboardingStep {
  id: number;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

interface OnboardingProgressIndicatorProps {
  steps: OnboardingStep[];
  currentStep: number;
}

export const OnboardingProgressIndicator = ({ steps, currentStep }: OnboardingProgressIndicatorProps) => {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Employee Onboarding Process</h2>
        <Badge variant="outline">
          Step {currentStep} of {steps.length}
        </Badge>
      </div>
      
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center min-w-0">
            <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
              currentStep === step.id 
                ? 'bg-blue-100 text-blue-800' 
                : currentStep > step.id 
                ? 'bg-green-100 text-green-800' 
                : 'bg-gray-100 text-gray-600'
            }`}>
              <step.icon className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm font-medium whitespace-nowrap">{step.title}</span>
              {currentStep > step.id && <CheckCircle className="w-4 h-4 flex-shrink-0" />}
            </div>
            {index < steps.length - 1 && (
              <ChevronRight className="w-4 h-4 text-gray-400 mx-1 flex-shrink-0" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
