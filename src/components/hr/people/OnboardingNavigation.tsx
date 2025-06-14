
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, CheckCircle, Loader2 } from "lucide-react";

interface OnboardingNavigationProps {
  currentStep: number;
  totalSteps: number;
  onPrev: () => void;
  onNext: () => void;
  canGoNext?: boolean;
}

export const OnboardingNavigation = ({ 
  currentStep, 
  totalSteps, 
  onPrev, 
  onNext, 
  canGoNext = true
}: OnboardingNavigationProps) => {
  return (
    <div className="flex justify-between">
      <Button 
        variant="outline" 
        onClick={onPrev}
        disabled={currentStep === 1}
      >
        <ChevronLeft className="w-4 h-4 mr-2" />
        Previous
      </Button>
      
      <Button onClick={onNext} disabled={!canGoNext}>
        Next
        <ChevronRight className="w-4 h-4 ml-2" />
      </Button>
    </div>
  );
};
