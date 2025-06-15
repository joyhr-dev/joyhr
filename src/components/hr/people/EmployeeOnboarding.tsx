
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2, Mail, Send } from "lucide-react";
import { OnboardingProgressIndicator } from "./OnboardingProgressIndicator";
import { OnboardingNavigation } from "./OnboardingNavigation";
import { OnboardingStepRenderer } from "./onboarding/OnboardingStepRenderer";
import { useOnboardingForm } from "./onboarding/useOnboardingForm";
import { useOnboardingSubmission } from "./onboarding/useOnboardingSubmission";
import { useOnboardingInvitation } from "./onboarding/useOnboardingInvitation";
import { steps } from "./onboarding/stepConfig";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface EmployeeOnboardingProps {
  user: User;
  onEmployeeAdded?: () => void;
}

export const EmployeeOnboarding = ({ user, onEmployeeAdded }: EmployeeOnboardingProps) => {
  const [currentStep, setCurrentStep] = useState(1);
  const { formData, updateFormData, resetForm, handleEmailChange } = useOnboardingForm();
  const { handleSubmit, isSubmitting } = useOnboardingSubmission({ user, onEmployeeAdded });
  const { sendInvitation, isSendingInvitation } = useOnboardingInvitation();

  const handleStepClick = (stepNumber: number) => {
    setCurrentStep(stepNumber);
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = async () => {
    await handleSubmit(formData, () => {
      resetForm();
      setCurrentStep(1);
    });
  };

  const handleSendInvitation = async () => {
    if (!formData.email) {
      return;
    }
    await sendInvitation(formData.email, formData.fullName);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Employee Onboarding</h3>
        <p className="text-gray-600">Complete all steps to add a new employee to the system. The employee will receive an email invitation to complete their profile and set up their account.</p>
      </div>

      <OnboardingProgressIndicator 
        steps={steps} 
        currentStep={currentStep}
        onStepClick={handleStepClick}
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
                onClick={handleSendInvitation}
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
          onPrev={prevStep}
          onNext={nextStep}
          canGoNext={true}
        />
      ) : (
        <div className="flex justify-between">
          <Button variant="outline" onClick={prevStep} disabled={isSubmitting}>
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
    </div>
  );
};
