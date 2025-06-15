
import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Loader2, Building2 } from "lucide-react";
import { RegistrationFormData } from "@/types/employee-registration";
import { Step1_BasicInfo } from "./steps/Step1_BasicInfo";
import { Step2_PersonalDetails } from "./steps/Step2_PersonalDetails";
import { Step3_EmploymentContact } from "./steps/Step3_EmploymentContact";
import { Step4_AddressInfo } from "./steps/Step4_AddressInfo";

interface RegistrationFormProps {
  companyCode: string | null;
  employeeId: string | null;
  initialData: Partial<RegistrationFormData>;
  onSubmitted: () => void;
}

export const RegistrationForm = ({ companyCode, employeeId, initialData, onSubmitted }: RegistrationFormProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;

  const [formData, setFormData] = useState<RegistrationFormData>({
    email: "",
    fullName: "",
    phone: "",
    icNumber: "",
    passportNumber: "",
    dateOfBirth: "",
    gender: "",
    nationality: "Malaysian",
    maritalStatus: "",
    race: "",
    religion: "",
    jobTitle: "",
    department: "",
    address: "",
    city: "",
    state: "",
    postcode: "",
    emergencyContactName: "",
    emergencyContactRelation: "",
    emergencyContactPhone: "",
    ...initialData,
  });

  const updateFormData = useCallback((updates: Partial<RegistrationFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  }, []);

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(formData.fullName && formData.email && formData.phone);
      case 2:
        return !!(formData.icNumber || formData.passportNumber);
      case 3:
        return !!(formData.jobTitle && formData.department);
      case 4:
        return !!(formData.address && formData.city && formData.state);
      default:
        return true;
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) {
      toast({
        title: "Incomplete Information",
        description: "Please fill in all required fields before proceeding.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      if (employeeId) {
        const { error } = await supabase
          .from('employees')
          .update({
            phone: formData.phone,
            ic_number: formData.icNumber || null,
            passport_number: formData.passportNumber || null,
            date_of_birth: formData.dateOfBirth || null,
            gender: formData.gender || null,
            nationality: formData.nationality,
            marital_status: formData.maritalStatus || null,
            race: formData.race || null,
            religion: formData.religion || null,
            job_title: formData.jobTitle,
            department: formData.department,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            postcode: formData.postcode || null,
            emergency_contact_name: formData.emergencyContactName || null,
            emergency_contact_relation: formData.emergencyContactRelation || null,
            emergency_contact_phone: formData.emergencyContactPhone || null,
          })
          .eq('id', employeeId);

        if (error) throw error;
        
        toast({
          title: "Profile Completed",
          description: "Your employee profile has been successfully created.",
        });
        onSubmitted();
      } else {
        const { error } = await supabase
          .from('employee_registration_applications')
          .insert({
            company_code: companyCode,
            email: formData.email,
            full_name: formData.fullName,
            phone: formData.phone,
            ic_number: formData.icNumber || null,
            passport_number: formData.passportNumber || null,
            date_of_birth: formData.dateOfBirth || null,
            gender: formData.gender || null,
            nationality: formData.nationality,
            marital_status: formData.maritalStatus || null,
            race: formData.race || null,
            religion: formData.religion || null,
            job_title: formData.jobTitle,
            department: formData.department,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            postcode: formData.postcode || null,
            emergency_contact_name: formData.emergencyContactName || null,
            emergency_contact_relation: formData.emergencyContactRelation || null,
            emergency_contact_phone: formData.emergencyContactPhone || null,
            application_data: formData as any,
            status: 'pending'
          });

        if (error) throw error;

        onSubmitted();
        toast({
          title: "Application Submitted",
          description: "Your employee registration has been submitted successfully. The HR team will review your application and notify you once it's approved.",
        });
      }
    } catch (error: any) {
      toast({
        title: "Submission Failed",
        description: error.message || "Failed to submit registration. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep < totalSteps) {
        setCurrentStep(currentStep + 1);
      } else {
        handleSubmit();
      }
    } else {
      toast({
        title: "Incomplete Information",
        description: "Please fill in all required fields before proceeding.",
        variant: "destructive",
      });
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStepContent = () => {
    const stepProps = { formData, updateFormData, isInviteFlow: !!employeeId };
    switch (currentStep) {
      case 1:
        return <Step1_BasicInfo {...stepProps} />;
      case 2:
        return <Step2_PersonalDetails {...stepProps} />;
      case 3:
        return <Step3_EmploymentContact {...stepProps} />;
      case 4:
        return <Step4_AddressInfo {...stepProps} />;
      default:
        return null;
    }
  };

  const stepTitles = [
    "Basic Information",
    "Personal Details", 
    "Employment & Emergency Contact",
    "Address Information"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Building2 className="w-8 h-8 text-blue-600" />
                <div>
                  <CardTitle className="text-2xl">Employee Registration</CardTitle>
                  <CardDescription>
                    Step {currentStep} of {totalSteps}: {stepTitles[currentStep - 1]}
                  </CardDescription>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => navigate('/auth')}
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Login</span>
              </Button>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(currentStep / totalSteps) * 100}%` }}
              />
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {renderStepContent()}

            <div className="flex justify-between pt-6">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
              >
                Previous
              </Button>
              
              <Button
                onClick={nextStep}
                disabled={isSubmitting || !validateStep(currentStep)}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : currentStep === totalSteps ? (
                  'Submit Application'
                ) : (
                  'Next Step'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
