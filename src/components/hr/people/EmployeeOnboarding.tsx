import { useState, useEffect } from "react";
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";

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
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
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

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user: authUser }, error } = await supabase.auth.getUser();
      console.log("Current authenticated user:", authUser);
      console.log("Auth check error:", error);
      setCurrentUser(authUser);
    };
    
    checkUser();
  }, []);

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

  const resetForm = () => {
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
    setIsSubmitted(false);
  };

  const handleSubmit = async () => {
    try {
      console.log("Starting employee submission...");
      await createEmployee(formData);
      setIsSubmitted(true);
    } catch (error) {
      console.error("Failed to submit employee:", error);
      // Error handling is done in the useEmployees hook
    }
  };

  // Show authentication warning if user is not authenticated
  if (!currentUser) {
    return (
      <div className="space-y-6">
        <Alert>
          <AlertDescription>
            You need to be logged in to add employees. Please authenticate first.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Show success message after submission
  if (isSubmitted) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              <h2 className="text-2xl font-bold text-green-700">Employee Successfully Added!</h2>
              <p className="text-gray-600">
                {formData.fullName} has been successfully added to the system.
              </p>
              <div className="pt-4">
                <button
                  onClick={resetForm}
                  className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
                >
                  Add Another Employee
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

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
