
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, Send } from "lucide-react";
import { OnboardingProgressIndicator } from "../OnboardingProgressIndicator";
import { OnboardingNavigation } from "../OnboardingNavigation";
import { OnboardingStepRenderer } from "./OnboardingStepRenderer";
import { type EmployeeFormData } from "@/hooks/useEmployees";
import { steps } from "./stepConfig";

interface OnboardingFormFlowProps {
  currentStep: number;
  onStepClick: (n: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onSubmit: () => void;
  formData: EmployeeFormData;
  updateFormData: (updates: Partial<EmployeeFormData>) => void;
  handleEmailChange: (email: string) => void;
  isSubmitting: boolean;
  canGoNext?: boolean;
  isSendingInvitation: boolean;
  onSendInvitation: () => void;
}

export const OnboardingFormFlow = ({
  currentStep,
  onStepClick,
  onPrev,
  onNext,
  onSubmit,
  formData,
  updateFormData,
  handleEmailChange,
  isSubmitting,
  canGoNext = true,
  isSendingInvitation,
  onSendInvitation,
}: OnboardingFormFlowProps) => (
  <>
    <OnboardingProgressIndicator
      steps={steps}
      currentStep={currentStep}
      onStepClick={onStepClick}
    />

    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>{steps[currentStep - 1]?.title}</CardTitle>
            <CardDescription>{steps[currentStep - 1]?.description}</CardDescription>
          </div>
          {formData.email && (
            <Button
              variant="outline"
              size="sm"
              onClick={onSendInvitation}
              disabled={isSendingInvitation || !formData.fullName}
              className="flex items-center gap-2"
            >
              {isSendingInvitation ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Send Invitation
                </>
              )}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <OnboardingStepRenderer
          currentStep={currentStep}
          formData={formData}
          updateFormData={updateFormData}
          onEmailChange={handleEmailChange}
        />
      </CardContent>
    </Card>

    {currentStep < steps.length ? (
      <OnboardingNavigation
        currentStep={currentStep}
        totalSteps={steps.length}
        onPrev={onPrev}
        onNext={onNext}
        canGoNext={canGoNext}
      />
    ) : (
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev} disabled={isSubmitting}>
          Previous
        </Button>
        <Button onClick={onSubmit} disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Submitting Application...
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4 mr-2" />
              Submit Application
            </>
          )}
        </Button>
      </div>
    )}
  </>
);
