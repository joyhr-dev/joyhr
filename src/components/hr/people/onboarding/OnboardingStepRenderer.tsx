
import React from "react";
import { PersonalInformationStep } from "../steps/PersonalInformationStep";
import { EmploymentDetailsStep } from "../steps/EmploymentDetailsStep";
import { ContactEmergencyStep } from "../steps/ContactEmergencyStep";
import { StatutoryRequirementsStep } from "../steps/StatutoryRequirementsStep";
import { BankingSalaryStep } from "../steps/BankingSalaryStep";
import { DocumentsStep } from "../steps/DocumentsStep";
import { ReviewSubmitStep } from "../steps/ReviewSubmitStep";
import { type EmployeeFormData } from "@/hooks/useEmployees";

interface OnboardingStepRendererProps {
  currentStep: number;
  formData: EmployeeFormData;
  updateFormData: (updates: Partial<EmployeeFormData>) => void;
  onEmailChange: (email: string) => void;
}

export const OnboardingStepRenderer = ({ 
  currentStep, 
  formData, 
  updateFormData, 
  onEmailChange 
}: OnboardingStepRendererProps) => {
  switch (currentStep) {
    case 1:
      return <PersonalInformationStep formData={formData} updateFormData={updateFormData} />;
    case 2:
      return <EmploymentDetailsStep formData={formData} updateFormData={updateFormData} />;
    case 3:
      return <ContactEmergencyStep formData={formData} updateFormData={updateFormData} />;
    case 4:
      return <StatutoryRequirementsStep formData={formData} updateFormData={updateFormData} />;
    case 5:
      return <BankingSalaryStep formData={formData} updateFormData={updateFormData} />;
    case 6:
      return <DocumentsStep formData={formData} updateFormData={updateFormData} />;
    case 7:
      return <ReviewSubmitStep formData={formData} onEmailChange={onEmailChange} />;
    default:
      return <PersonalInformationStep formData={formData} updateFormData={updateFormData} />;
  }
};
