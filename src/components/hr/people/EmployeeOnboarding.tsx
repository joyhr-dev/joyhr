
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2, User, Briefcase, Phone, Shield, CreditCard, FileText, CheckSquare } from "lucide-react";
import { OnboardingProgressIndicator } from "./OnboardingProgressIndicator";
import { OnboardingNavigation } from "./OnboardingNavigation";
import { PersonalInformationStep } from "./steps/PersonalInformationStep";
import { EmploymentDetailsStep } from "./steps/EmploymentDetailsStep";
import { ContactEmergencyStep } from "./steps/ContactEmergencyStep";
import { StatutoryRequirementsStep } from "./steps/StatutoryRequirementsStep";
import { BankingSalaryStep } from "./steps/BankingSalaryStep";
import { DocumentsStep } from "./steps/DocumentsStep";
import { ReviewSubmitStep } from "./steps/ReviewSubmitStep";
import { useEmployees, type EmployeeFormData } from "@/hooks/useEmployees";
import { useToast } from "@/hooks/use-toast";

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

const steps = [
  { id: 1, title: "Personal Information", description: "Basic personal details", icon: User },
  { id: 2, title: "Employment Details", description: "Job and work information", icon: Briefcase },
  { id: 3, title: "Contact & Emergency", description: "Contact and emergency details", icon: Phone },
  { id: 4, title: "Statutory Requirements", description: "EPF, SOCSO, and tax information", icon: Shield },
  { id: 5, title: "Banking & Salary", description: "Salary and banking details", icon: CreditCard },
  { id: 6, title: "Documents", description: "Upload required documents", icon: FileText },
  { id: 7, title: "Review & Submit", description: "Review and submit application", icon: CheckSquare }
];

export const EmployeeOnboarding = ({ user, onEmployeeAdded }: EmployeeOnboardingProps) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<EmployeeFormData>({
    fullName: "",
    icNumber: "",
    passportNumber: "",
    dateOfBirth: "",
    gender: "",
    nationality: "Malaysian",
    maritalStatus: "",
    race: "",
    religion: "",
    employeeId: "",
    jobTitle: "",
    department: "",
    startDate: "",
    employmentType: "Permanent",
    probationPeriod: "3",
    reportingManager: "",
    workLocation: "",
    epfNumber: "",
    socsoNumber: "",
    eisNumber: "",
    taxNumber: "",
    address: "",
    city: "",
    state: "",
    postcode: "",
    phone: "",
    email: "",
    emergencyContactName: "",
    emergencyContactRelation: "",
    emergencyContactPhone: "",
    bankName: "",
    accountNumber: "",
    basicSalary: "",
    allowances: ""
  });

  const { createEmployee, isLoading } = useEmployees();
  const { toast } = useToast();

  const updateFormData = (updates: Partial<EmployeeFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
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

  const handleSubmit = async () => {
    try {
      await createEmployee(formData);
      
      // Reset form
      setFormData({
        fullName: "",
        icNumber: "",
        passportNumber: "",
        dateOfBirth: "",
        gender: "",
        nationality: "Malaysian",
        maritalStatus: "",
        race: "",
        religion: "",
        employeeId: "",
        jobTitle: "",
        department: "",
        startDate: "",
        employmentType: "Permanent",
        probationPeriod: "3",
        reportingManager: "",
        workLocation: "",
        epfNumber: "",
        socsoNumber: "",
        eisNumber: "",
        taxNumber: "",
        address: "",
        city: "",
        state: "",
        postcode: "",
        phone: "",
        email: "",
        emergencyContactName: "",
        emergencyContactRelation: "",
        emergencyContactPhone: "",
        bankName: "",
        accountNumber: "",
        basicSalary: "",
        allowances: ""
      });
      
      setCurrentStep(1);
      
      // Notify parent component that employee was added
      onEmployeeAdded?.();
      
    } catch (error) {
      console.error("Failed to create employee:", error);
    }
  };

  const renderCurrentStep = () => {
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
        return <ReviewSubmitStep formData={formData} />;
      default:
        return <PersonalInformationStep formData={formData} updateFormData={updateFormData} />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Employee Onboarding</h3>
        <p className="text-gray-600">Complete all steps to add a new employee to the system</p>
      </div>

      <OnboardingProgressIndicator steps={steps} currentStep={currentStep} />

      <Card>
        <CardHeader>
          <CardTitle>{steps[currentStep - 1]?.title}</CardTitle>
          <CardDescription>{steps[currentStep - 1]?.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {renderCurrentStep()}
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
          <Button variant="outline" onClick={prevStep} disabled={isLoading}>
            Previous
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Submit & Complete Onboarding
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
};
