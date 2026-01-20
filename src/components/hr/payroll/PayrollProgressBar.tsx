import { CheckCircle, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface PayrollProgressBarProps {
  currentStep: number;
  totalSteps: number;
  stepLabels: string[];
}

export const PayrollProgressBar = ({ currentStep, totalSteps, stepLabels }: PayrollProgressBarProps) => {
  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between relative">
        {/* Progress line */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-muted -z-10">
          <div 
            className="h-full bg-primary transition-all duration-500 ease-in-out"
            style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
          />
        </div>

        {/* Steps */}
        {stepLabels.map((label, index) => {
          const stepNumber = index + 1;
          const isCompleted = currentStep > stepNumber;
          const isCurrent = currentStep === stepNumber;
          const isPending = currentStep < stepNumber;

          return (
            <div key={stepNumber} className="flex flex-col items-center flex-1">
              {/* Circle indicator */}
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300
                ${isCompleted ? 'bg-primary border-primary text-primary-foreground' : ''}
                ${isCurrent ? 'bg-primary/10 border-primary text-primary scale-110' : ''}
                ${isPending ? 'bg-background border-muted-foreground/30 text-muted-foreground' : ''}
              `}>
                {isCompleted ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <span className="font-semibold">{stepNumber}</span>
                )}
              </div>

              {/* Label */}
              <div className="mt-2 text-center">
                <div className={`text-xs font-medium ${isCurrent ? 'text-primary' : isPending ? 'text-muted-foreground' : 'text-foreground'}`}>
                  {label}
                </div>
                {isCurrent && (
                  <Badge variant="secondary" className="mt-1 text-xs">Current</Badge>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};






