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
import { supabase } from "@/integrations/supabase/client";
import { useCompanyData } from "@/hooks/useCompanyData";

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
  const [isSubmitting, setIsSubmitting] = useState(false);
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
  const { currentCompany } = useCompanyData();

  const updateFormData = (updates: Partial<EmployeeFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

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

  const saveOnboardingApplication = async (applicationData: EmployeeFormData) => {
    if (!currentCompany) {
      throw new Error("No company selected");
    }

    try {
      const { error } = await supabase
        .from('onboarding_applications')
        .insert({
          company_id: currentCompany.id,
          full_name: applicationData.fullName,
          ic_number: applicationData.icNumber,
          passport_number: applicationData.passportNumber,
          date_of_birth: applicationData.dateOfBirth,
          gender: applicationData.gender,
          nationality: applicationData.nationality,
          marital_status: applicationData.maritalStatus,
          race: applicationData.race,
          religion: applicationData.religion,
          employee_id: applicationData.employeeId,
          job_title: applicationData.jobTitle,
          department: applicationData.department,
          start_date: applicationData.startDate,
          employment_type: applicationData.employmentType,
          probation_period: parseInt(applicationData.probationPeriod || "3"),
          reporting_manager: applicationData.reportingManager,
          work_location: applicationData.workLocation,
          epf_number: applicationData.epfNumber,
          socso_number: applicationData.socsoNumber,
          eis_number: applicationData.eisNumber,
          tax_number: applicationData.taxNumber,
          address: applicationData.address,
          city: applicationData.city,
          state: applicationData.state,
          postcode: applicationData.postcode,
          phone: applicationData.phone,
          email: applicationData.email,
          emergency_contact_name: applicationData.emergencyContactName,
          emergency_contact_relation: applicationData.emergencyContactRelation,
          emergency_contact_phone: applicationData.emergencyContactPhone,
          bank_name: applicationData.bankName,
          account_number: applicationData.accountNumber,
          basic_salary: applicationData.basicSalary ? parseFloat(applicationData.basicSalary) : null,
          allowances: applicationData.allowances ? parseFloat(applicationData.allowances) : null,
          application_data: applicationData as any,
          submitted_by: user.id,
          status: 'pending'
        });

      if (error) {
        console.error('Error saving onboarding application:', error);
        throw error;
      }

      toast({
        title: "Application Submitted",
        description: "The onboarding application has been submitted for review. HR admins will be notified.",
      });
    } catch (error) {
      console.error('Failed to save onboarding application:', error);
      throw error;
    }
  };

  const sendInvitationEmail = async (employeeData: EmployeeFormData) => {
    if (!employeeData.email) {
      throw new Error("Email address is required to send invitation");
    }

    try {
      const { error } = await supabase.functions.invoke('send-signup-email', {
        body: {
          email: employeeData.email,
          firstName: employeeData.fullName.split(' ')[0] || employeeData.fullName,
          lastName: employeeData.fullName.split(' ').slice(1).join(' ') || ''
        }
      });

      if (error) {
        console.error('Error sending invitation email:', error);
        throw new Error('Failed to send invitation email');
      }

      toast({
        title: "Invitation Sent",
        description: `An invitation email has been sent to ${employeeData.email}`,
      });
    } catch (error) {
      console.error('Error sending invitation:', error);
      toast({
        title: "Warning",
        description: "Application was saved but invitation email could not be sent. Please send manually.",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async () => {
    if (!formData.email) {
      toast({
        title: "Email Required",
        description: "Please provide an email address to send the login invitation.",
        variant: "destructive",
      });
      return;
    }

    if (!currentCompany) {
      toast({
        title: "Error",
        description: "No company selected. Please contact your administrator.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Check if user role allows direct employee creation or requires approval
      const { data: userRole } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

      const canCreateDirectly = userRole?.role === 'company_admin' || userRole?.role === 'hr_admin';

      if (canCreateDirectly) {
        // Create employee directly and send invitation
        await createEmployee(formData);
        await sendInvitationEmail(formData);
      } else {
        // Save as pending application for review
        await saveOnboardingApplication(formData);
      }
      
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
      console.error("Failed to complete onboarding:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailChange = (email: string) => {
    updateFormData({ email });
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
        return <ReviewSubmitStep formData={formData} onEmailChange={handleEmailChange} />;
      default:
        return <PersonalInformationStep formData={formData} updateFormData={updateFormData} />;
    }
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
          <Button variant="outline" onClick={prevStep} disabled={isSubmitting}>
            Previous
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || isLoading}>
            {isSubmitting || isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {isSubmitting ? "Submitting Application..." : "Processing..."}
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
