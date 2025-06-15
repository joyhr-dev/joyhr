import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle, Loader2, Mail, Send, UserPlus } from "lucide-react";
import { OnboardingProgressIndicator } from "./OnboardingProgressIndicator";
import { OnboardingNavigation } from "./OnboardingNavigation";
import { OnboardingStepRenderer } from "./onboarding/OnboardingStepRenderer";
import { useOnboardingForm } from "./onboarding/useOnboardingForm";
import { useOnboardingSubmission } from "./onboarding/useOnboardingSubmission";
import { useOnboardingInvitation } from "./onboarding/useOnboardingInvitation";
import { steps } from "./onboarding/stepConfig";
import { OnboardingModeToggle } from "./onboarding/OnboardingModeToggle";
import { DirectInvitationForm } from "./onboarding/DirectInvitationForm";
import { OnboardingFormFlow } from "./onboarding/OnboardingFormFlow";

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
  const [invitationMode, setInvitationMode] = useState<'form' | 'direct'>('direct');
  const [directInviteEmail, setDirectInviteEmail] = useState('');
  const [directInviteName, setDirectInviteName] = useState('');
  
  const { formData, updateFormData, resetForm, handleEmailChange } = useOnboardingForm();
  const { handleSubmit, isSubmitting } = useOnboardingSubmission({ user, onEmployeeAdded });
  const { sendInvitation, isSendingInvitation } = useOnboardingInvitation();

  const handleStepClick = (stepNumber: number) => setCurrentStep(stepNumber);
  const nextStep = () => currentStep < steps.length && setCurrentStep(currentStep + 1);
  const prevStep = () => currentStep > 1 && setCurrentStep(currentStep - 1);

  const onSubmit = async () => {
    await handleSubmit(formData, () => {
      resetForm();
      setCurrentStep(1);
    });
  };

  const handleSendInvitation = async () => {
    if (!formData.email) return;
    await sendInvitation(formData.email, formData.fullName);
  };

  const handleDirectInvitation = async () => {
    if (!directInviteEmail || !directInviteName) return;
    await sendInvitation(directInviteEmail, directInviteName);
    setDirectInviteEmail('');
    setDirectInviteName('');
    onEmployeeAdded?.();
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Employee Onboarding</h3>
        <p className="text-gray-600">
          {invitationMode === 'direct' 
            ? "Send a direct invitation link to the employee. They will complete all their information during the signup process."
            : "Complete all steps to add a new employee to the system. The employee will receive an email invitation to complete their profile and set up their account."
          }
        </p>
      </div>

      <OnboardingModeToggle mode={invitationMode} onModeChange={setInvitationMode} />

      {invitationMode === 'direct' ? (
        <DirectInvitationForm
          email={directInviteEmail}
          name={directInviteName}
          onEmailChange={setDirectInviteEmail}
          onNameChange={setDirectInviteName}
          loading={isSendingInvitation}
          onSendInvitation={handleDirectInvitation}
        />
      ) : (
        <OnboardingFormFlow
          currentStep={currentStep}
          onStepClick={handleStepClick}
          onPrev={prevStep}
          onNext={nextStep}
          onSubmit={onSubmit}
          formData={formData}
          updateFormData={updateFormData}
          handleEmailChange={handleEmailChange}
          isSubmitting={isSubmitting}
          isSendingInvitation={isSendingInvitation}
          onSendInvitation={handleSendInvitation}
        />
      )}
    </div>
  );
};
