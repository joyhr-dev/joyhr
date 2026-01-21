
import { CheckCircle, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Step {
  id: number;
  title: string;
  description: string;
  icon: any;
}

interface OnboardingProgressIndicatorProps {
  steps: Step[];
  currentStep: number;
  onStepClick?: (stepNumber: number) => void;
}

export const OnboardingProgressIndicator = ({ 
  steps, 
  currentStep, 
  onStepClick 
}: OnboardingProgressIndicatorProps) => {
  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between relative">
        {/* Progress Line */}
        <div className="absolute top-6 left-0 w-full h-0.5 bg-gray-200">
          <div 
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          />
        </div>

        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          const isClickable = !!onStepClick; // Allow clicking on any step
          
          return (
            <div key={step.id} className="relative flex flex-col items-center">
              <Button
                variant="ghost"
                className={`w-12 h-12 rounded-full border-2 flex items-center justify-center relative z-10 transition-all duration-300 ${
                  isCompleted 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-lg' 
                    : isCurrent 
                    ? 'bg-white border-blue-600 text-blue-600 shadow-lg' 
                    : 'bg-white border-gray-300 text-gray-400'
                } ${isClickable ? 'cursor-pointer hover:scale-110 hover:shadow-xl' : 'cursor-default'}`}
                onClick={() => isClickable && onStepClick?.(stepNumber)}
                disabled={!isClickable}
              >
                {isCompleted ? (
                  <CheckCircle className="w-6 h-6" />
                ) : (
                  <span className="text-sm font-semibold">{stepNumber}</span>
                )}
              </Button>
              
              <div className="mt-3 text-center max-w-24">
                <p className={`text-xs font-medium ${
                  isCurrent ? 'text-blue-600' : isCompleted ? 'text-gray-700' : 'text-gray-400'
                }`}>
                  {step.title}
                </p>
                <p className="text-xs text-gray-500 mt-1 hidden sm:block">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
