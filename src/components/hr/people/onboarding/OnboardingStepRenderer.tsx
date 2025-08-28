
import React from "react";
import { BasicInformationStep } from "../steps/BasicInformationStep";
import { EmploymentDetailsStep } from "../steps/EmploymentDetailsStep";
import { PersonalStatusStep } from "../steps/PersonalStatusStep";
import { StatutoryInformationStep } from "../steps/StatutoryInformationStep";
import { BankingInformationStep } from "../steps/BankingInformationStep";
import { AddressInformationStep } from "../steps/AddressInformationStep";
import { EmergencyContactStep } from "../steps/EmergencyContactStep";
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
      return <BasicInformationStep formData={formData} updateFormData={updateFormData} />;
    case 2:
      return <EmploymentDetailsStep formData={formData} updateFormData={updateFormData} />;
    case 3:
      return <PersonalStatusStep formData={formData} updateFormData={updateFormData} />;
    case 4:
      return <StatutoryInformationStep formData={formData} updateFormData={updateFormData} />;
    case 5:
      return <BankingInformationStep formData={formData} updateFormData={updateFormData} />;
    case 6:
      return <AddressInformationStep formData={formData} updateFormData={updateFormData} />;
    case 7:
      return <EmergencyContactStep formData={formData} updateFormData={updateFormData} />;
    case 8:
      return <ReviewSubmitStep formData={formData} onEmailChange={onEmailChange} />;
    default:
      return <BasicInformationStep formData={formData} updateFormData={updateFormData} />;
  }
};
