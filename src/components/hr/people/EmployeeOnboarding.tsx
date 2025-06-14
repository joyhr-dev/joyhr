
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  User, 
  Briefcase, 
  MapPin, 
  CreditCard,
  Shield,
  CheckCircle,
  FileText
} from "lucide-react";
import { OnboardingProgressIndicator } from "./OnboardingProgressIndicator";
import { OnboardingNavigation } from "./OnboardingNavigation";
import { PersonalInformationStep } from "./steps/PersonalInformationStep";
import { EmploymentDetailsStep } from "./steps/EmploymentDetailsStep";
import { StatutoryRequirementsStep } from "./steps/StatutoryRequirementsStep";
import { ContactEmergencyStep } from "./steps/ContactEmergencyStep";
import { BankingSalaryStep } from "./steps/BankingSalaryStep";
import { DocumentsStep } from "./steps/DocumentsStep";
import { ReviewSubmitStep } from "./steps/ReviewSubmitStep";
import { useEmployees, EmployeeFormData } from "@/hooks/useEmployees";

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
}

const onboardingSteps = [
  { id: 1, title: "Personal Information", icon: User, description: "Basic personal details and identification" },
  { id: 2, title: "Employment Details", icon: Briefcase, description: "Position, department, and contract information" },
  { id: 3, title: "Statutory Requirements", icon: Shield, description: "EPF, SOCSO, EIS, and tax information" },
  { id: 4, title: "Contact & Emergency", icon: MapPin, description: "Address and emergency contact details" },
  { id: 5, title: "Banking & Salary", icon: CreditCard, description: "Bank account and salary information" },
  { id: 6, title: "Documents", icon: FileText, description: "Upload required documents" },
  { id: 7, title: "Review & Submit", icon: CheckCircle, description: "Review all information before submission" }
];

export const EmployeeOnboarding = ({ user }: EmployeeOnboardingProps) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<EmployeeFormData>({
    // Personal Information
    fullName: "",
    icNumber: "",
    passportNumber: "",
    dateOfBirth: "",
    gender: "",
    nationality: "Malaysian",
    maritalStatus: "",
    race: "",
    religion: "",
    
    // Employment Details
    employeeId: "",
    jobTitle: "",
    department: "",
    startDate: "",
    employmentType: "Permanent",
    probationPeriod: "3",
    reportingManager: "",
    workLocation: "",
    
    // Statutory Requirements
    epfNumber: "",
    socsoNumber: "",
    eisNumber: "",
    taxNumber: "",
    
    // Contact & Emergency
    address: "",
    city: "",
    state: "",
    postcode: "",
    phone: "",
    email: "",
    emergencyContactName: "",
    emergencyContactRelation: "",
    emergencyContactPhone: "",
    
    // Banking & Salary
    bankName: "",
    accountNumber: "",
    basicSalary: "",
    allowances: "",
  });

  const { createEmployee, isLoading } = useEmployees();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < onboardingSteps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      await createEmployee(formData);
      // Reset form after successful submission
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
        allowances: "",
      });
      setCurrentStep(1);
    } catch (error) {
      console.error("Failed to submit employee:", error);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <PersonalInformationStep 
            formData={formData} 
            handleInputChange={handleInputChange} 
          />
        );
      case 2:
        return (
          <EmploymentDetailsStep 
            formData={formData} 
            handleInputChange={handleInputChange} 
          />
        );
      case 3:
        return (
          <StatutoryRequirementsStep 
            formData={formData} 
            handleInputChange={handleInputChange} 
          />
        );
      case 4:
        return (
          <ContactEmergencyStep 
            formData={formData} 
            handleInputChange={handleInputChange} 
          />
        );
      case 5:
        return (
          <BankingSalaryStep 
            formData={formData} 
            handleInputChange={handleInputChange} 
          />
        );
      case 6:
        return <DocumentsStep />;
      case 7:
        return <ReviewSubmitStep formData={formData} />;
      default:
        return null;
    }
  };

  // Get the current step's icon component
  const CurrentStepIcon = onboardingSteps[currentStep - 1]?.icon;

  return (
    <div className="space-y-6">
      <OnboardingProgressIndicator 
        steps={onboardingSteps} 
        currentStep={currentStep} 
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            {CurrentStepIcon && (
              <CurrentStepIcon className="w-5 h-5" />
            )}
            <span>{onboardingSteps[currentStep - 1]?.title}</span>
          </CardTitle>
          <CardDescription>
            {onboardingSteps[currentStep - 1]?.description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderStepContent()}
        </CardContent>
      </Card>

      <OnboardingNavigation
        currentStep={currentStep}
        totalSteps={onboardingSteps.length}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onSubmit={handleSubmit}
        isSubmitting={isLoading}
      />
    </div>
  );
};
