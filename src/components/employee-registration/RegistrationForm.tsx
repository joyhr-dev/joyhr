
import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { RegistrationFormData } from "@/types/employee-registration";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Step1_BasicInfo } from "./steps/Step1_BasicInfo";
import { Step2_EmploymentDetails } from "./steps/Step2_EmploymentDetails";
import { Step3_PersonalStatus } from "./steps/Step3_PersonalStatus";
import { Step4_GovernmentNumbers } from "./steps/Step4_GovernmentNumbers";
import { Step5_BankingInformation } from "./steps/Step5_BankingInformation";
import { Step6_AddressInfo } from "./steps/Step6_AddressInfo";
import { Step7_EmergencyContact } from "./steps/Step7_EmergencyContact";
import { Step8_Preview } from "./steps/Step8_Preview";
import { AlertCircle } from "lucide-react";

interface RegistrationFormProps {
  companyCode: string | null;
  employeeId: string | null;
  initialData: Partial<RegistrationFormData>;
  onSubmitted: () => void;
  token?: string | null;
}

export const RegistrationForm = ({ companyCode, employeeId, initialData, onSubmitted, token }: RegistrationFormProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const totalSteps = 8; // Updated to include preview step

  // Initialize form data with default values
  const [formData, setFormData] = useState<RegistrationFormData>({
    // Basic Information
    email: initialData.email || "",
    fullName: initialData.fullName || "",
    phone: initialData.phone || "",
    
    // Identity & Nationality
    isMalaysianResident: false,
    icNumber: initialData.icNumber || "",
    passportNumber: initialData.passportNumber || "",
    passportExpiryDate: initialData.passportExpiryDate || "",
    nationality: initialData.nationality || "",
    dateOfBirth: initialData.dateOfBirth || "",
    gender: initialData.gender || "",
    race: initialData.race || "",
    religion: initialData.religion || "",
    
    // Employment Details (Basic info only - no salary/allowance)
    jobTitle: initialData.jobTitle || "",
    department: initialData.department || "",
    offerLetterFile: undefined,
    
         // Personal Status (MTD-related information)
     maritalStatus: initialData.maritalStatus || "",
     spouseWorking: false,
     spouseDisabled: false,
     hasChildrenUnder18: false,
     numberOfChildren: 0,
     childrenInHigherEducation: undefined,
     hasDisabledChildren: false,
     disabledChildrenCount: undefined,
     disabledChildrenInHigherEducation: undefined,
    
    // Government Numbers (Basic numbers only - no EPF category)
    epfNumber: initialData.epfNumber || "",
    socsoNumber: initialData.socsoNumber || "",
    incomeTaxNumber: initialData.incomeTaxNumber || "",
    isDisabled: false,
    
    // Banking Information
    bankName: initialData.bankName || "",
    bankAccountNumber: initialData.bankAccountNumber || "",
    
    // Address Information
    address: initialData.address || "",
    city: initialData.city || "",
    state: initialData.state || "",
    postcode: initialData.postcode || "",
    
    // Emergency Contact
    emergencyContactName: initialData.emergencyContactName || "",
    emergencyContactRelation: initialData.emergencyContactRelation || "",
    emergencyContactPhone: initialData.emergencyContactPhone || "",
  });



  const updateFormData = useCallback((updates: Partial<RegistrationFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  }, []);

  // Function to mark invitation token as used
  const markInvitationAsUsed = async (token: string) => {
    try {
      const { error } = await supabase.functions.invoke('mark-invitation-used', {
        body: { token }
      });
      
      if (error) {
        console.error('Failed to mark invitation as used:', error);
        // Don't throw error here as the main submission was successful
      } else {
        console.log('✅ Invitation token marked as used');
      }
    } catch (error) {
      console.error('Error marking invitation as used:', error);
      // Don't throw error here as the main submission was successful
    }
  };

  const handleSubmit = async () => {
    if (!companyCode) {
      toast({
        title: "Error",
        description: "Company code is required",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Create the registration application with only employee-provided information
      const { data, error } = await supabase
        .from("employee_registration_applications")
        .insert([
          {
            company_code: companyCode,
            email: formData.email,
            full_name: formData.fullName,
            phone: formData.phone,
            ic_number: formData.icNumber || null,
            passport_number: formData.passportNumber || null,
            date_of_birth: formData.dateOfBirth || null,
            gender: formData.gender || null,
            nationality: formData.nationality || null,
            marital_status: formData.maritalStatus || null,
            race: formData.race || null,
            religion: formData.religion || null,
            job_title: formData.jobTitle || null,
            department: formData.department || null,
            address: formData.address || null,
            city: formData.city || null,
            state: formData.state || null,
            postcode: formData.postcode || null,
            emergency_contact_name: formData.emergencyContactName || null,
            emergency_contact_relation: formData.emergencyContactRelation || null,
            emergency_contact_phone: formData.emergencyContactPhone || null,
            // Store all form data including MTD-related information for employer completion
            application_data: {
              ...formData,
              // Convert File object to string for JSON serialization
              offerLetterFile: formData.offerLetterFile ? {
                name: formData.offerLetterFile.name,
                size: formData.offerLetterFile.size,
                type: formData.offerLetterFile.type
              } : null,
              // Ensure all child-related fields have proper values
              childrenInHigherEducation: formData.childrenInHigherEducation || 0,
              disabledChildrenCount: formData.disabledChildrenCount || 0,
              disabledChildrenInHigherEducation: formData.disabledChildrenInHigherEducation || 0
            },
            status: "pending",
          },
        ])
        .select()
        .single();

      if (error) {
        console.error("❌ Error creating registration application:", error);
        console.error("❌ Error details:", {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        console.error("❌ Form data being sent:", {
          company_code: companyCode,
          email: formData.email,
          full_name: formData.fullName,
          application_data: {
            ...formData,
            offerLetterFile: formData.offerLetterFile ? {
              name: formData.offerLetterFile.name,
              size: formData.offerLetterFile.size,
              type: formData.offerLetterFile.type
            } : null,
            childrenInHigherEducation: formData.childrenInHigherEducation || 0,
            disabledChildrenCount: formData.disabledChildrenCount || 0,
            disabledChildrenInHigherEducation: formData.disabledChildrenInHigherEducation || 0
          }
        });
        throw error;
      }

      console.log("✅ Registration application created:", data);

      // Mark invitation token as used if available
      if (token) {
        await markInvitationAsUsed(token);
      }

      setIsSubmitted(true);
      
      toast({
        title: "Success!",
        description: "Your registration has been submitted successfully. HR will review and complete the remaining details.",
      });

      onSubmitted();
    } catch (error) {
      console.error("❌ Error submitting registration:", error);
      toast({
        title: "Error",
        description: "Failed to submit registration. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      const newStep = currentStep + 1;
      setCurrentStep(newStep);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStep = () => {
    const stepProps = {
      formData,
      updateFormData,
      isInviteFlow: !!token,
    };



    // Fallback component in case of errors
    const FallbackStep = () => (
      <div className="p-8 text-center">
        <h3 className="text-lg font-semibold text-red-600 mb-4">Step {currentStep} Loading Error</h3>
        <p className="text-gray-600 mb-4">There was an issue loading this step. Please try refreshing the page.</p>
        <div className="text-sm text-gray-500">
          <p>Current Step: {currentStep}</p>
          <p>Total Steps: {totalSteps}</p>
          <p>Form Data Keys: {Object.keys(formData || {}).join(', ')}</p>
        </div>
      </div>
    );

          try {
        switch (currentStep) {
          case 1:
            return <Step1_BasicInfo {...stepProps} />;
          case 2:
            return <Step2_EmploymentDetails {...stepProps} />;
          case 3:
            return <Step3_PersonalStatus {...stepProps} />;
          case 4:
            return <Step4_GovernmentNumbers {...stepProps} />;
          case 5:
            return <Step5_BankingInformation {...stepProps} />;
          case 6:
            return <Step6_AddressInfo {...stepProps} />;
          case 7:
            return <Step7_EmergencyContact {...stepProps} />;
          case 8:
            return <Step8_Preview {...stepProps} />;
          default:
            return <Step1_BasicInfo {...stepProps} />;
        }
      } catch (error) {
        console.error('Error rendering step:', error);
        return <FallbackStep />;
      }
  };

  const getStepTitle = (step: number) => {
    const titles = [
      "Basic Information & Identity",
      "Employment Details", 
      "Personal Status & MTD Information",
      "Statutory Information",
      "Banking Information",
      "Address Information",
      "Emergency Contact",
      "Preview"
    ];
    return titles[step - 1] || "Step";
  };

  const canProceedToNext = () => {
    // Basic validation for each step
    switch (currentStep) {
      case 1:
        const basicInfoValid = formData.fullName && formData.email && formData.phone;
        const identityValid = formData.dateOfBirth && formData.gender;
        const residencyValid = (formData.isMalaysianResident && formData.icNumber) || 
                              (!formData.isMalaysianResident && formData.passportNumber && formData.passportExpiryDate);
        const nationalityValid = formData.nationality && formData.race && formData.religion;
        
        const step1Valid = basicInfoValid && identityValid && residencyValid && nationalityValid;
        
        // Debug logging for step 1
        if (currentStep === 1) {
          console.log('Step 1 Validation Debug:', {
            basicInfoValid,
            identityValid,
            residencyValid,
            nationalityValid,
            step1Valid,
            formData: {
              fullName: formData.fullName,
              email: formData.email,
              phone: formData.phone,
              dateOfBirth: formData.dateOfBirth,
              gender: formData.gender,
              isMalaysianResident: formData.isMalaysianResident,
              icNumber: formData.icNumber,
              passportNumber: formData.passportNumber,
              passportExpiryDate: formData.passportExpiryDate,
              nationality: formData.nationality,
              race: formData.race,
              religion: formData.religion
            }
          });
        }
        
        return step1Valid;
        
      case 2:
        const step2Valid = formData.jobTitle && formData.department;
        if (currentStep === 2) {
          console.log('Step 2 Validation Debug:', {
            step2Valid,
            jobTitle: formData.jobTitle,
            department: formData.department
          });
        }
        return step2Valid;
        
      case 3:
        const maritalValid = formData.maritalStatus;
        const spouseValid = formData.maritalStatus !== "Married" || formData.spouseWorking !== undefined;
        const childrenValid = !formData.hasChildrenUnder18 || (formData.hasChildrenUnder18 && formData.numberOfChildren > 0);
        
        // No validation for child information - allow any values
        const step3Valid = maritalValid && spouseValid && childrenValid;
        
        if (currentStep === 3) {
          console.log('Step 3 Validation Debug:', {
            step3Valid,
            maritalValid,
            spouseValid,
            childrenValid
          });
        }
        
        return step3Valid;
        
      case 4:
        const step4Valid = formData.epfNumber && formData.socsoNumber && formData.incomeTaxNumber;
        if (currentStep === 4) {
          console.log('Step 4 Validation Debug:', {
            step4Valid,
            epfNumber: formData.epfNumber,
            socsoNumber: formData.socsoNumber,
            incomeTaxNumber: formData.incomeTaxNumber
          });
        }
        return step4Valid;
        
      case 5:
        const step5Valid = formData.bankName && formData.bankAccountNumber;
        if (currentStep === 5) {
          console.log('Step 5 Validation Debug:', {
            step5Valid,
            bankName: formData.bankName,
            bankAccountNumber: formData.bankAccountNumber
          });
        }
        return step5Valid;
        
      case 6:
        const step6Valid = formData.address && formData.city && formData.state && formData.postcode;
        if (currentStep === 6) {
          console.log('Step 6 Validation Debug:', {
            step6Valid,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            postcode: formData.postcode
          });
        }
        return step6Valid;
        
      case 7:
        const step7Valid = formData.emergencyContactName && formData.emergencyContactRelation && formData.emergencyContactPhone;
        if (currentStep === 7) {
          console.log('Step 7 Validation Debug:', {
            step7Valid,
            emergencyContactName: formData.emergencyContactName,
            emergencyContactRelation: formData.emergencyContactRelation,
            emergencyContactPhone: formData.emergencyContactPhone
          });
        }
        return step7Valid;
        
      case 8:
        // Preview step - always allow proceeding to submit
        return true;
        
      default:
        return false;
    }
  };

  // Show success message after submission
  if (isSubmitted) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-green-900">
              Thank You For Completing the Form!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Registration Submitted Successfully</h3>
              <p className="text-gray-600">
                We will notify you again after reviewing and approving your information.
              </p>
            </div>
            
            {/* What Happens Next Section */}
            <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-4 text-center">What Happens Next?</h4>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 bg-white border border-blue-200 rounded-lg">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-sm font-medium text-blue-900">HR Review</p>
                    <p className="text-xs text-blue-700">Your application will be reviewed by HR personnel</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-white border border-blue-200 rounded-lg">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-sm font-medium text-blue-900">Employment Details Completion</p>
                    <p className="text-xs text-blue-700">HR will complete salary, allowance, EPF category, and MTD employee type</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-white border border-blue-200 rounded-lg">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-sm font-medium text-blue-900">Final Approval</p>
                    <p className="text-xs text-blue-700">Once complete, your employment will be finalized</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-gray-900">
            Employee Registration Form
          </CardTitle>
          <p className="text-gray-600">
            Step {currentStep} of {totalSteps}: {getStepTitle(currentStep)}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Please complete all required fields. HR will complete the remaining employment details.
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Progress</span>
              <span>{Math.round((currentStep / totalSteps) * 100)}%</span>
            </div>
            <Progress value={(currentStep / totalSteps) * 100} className="h-2" />
          </div>

          {/* Step Content */}
          <div className="min-h-[400px]">
            {renderStep()}
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
            >
              Previous
            </Button>

            <div className="flex gap-2">
              {currentStep < totalSteps ? (
                <Button
                  onClick={nextStep}
                  disabled={!canProceedToNext()}
                >
                  Next
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={!canProceedToNext() || isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Submit Registration"}
                </Button>
              )}
            </div>
          </div>

          {/* Validation Status */}
          {!canProceedToNext() && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-600" />
                <span className="text-sm font-medium text-yellow-800">
                  Please complete all required fields to continue
                </span>
              </div>
              <div className="mt-2 text-xs text-yellow-700">
                {currentStep === 1 && (
                  <div>
                    Missing fields: {
                      [
                        !formData.fullName && 'Full Name',
                        !formData.email && 'Email',
                        !formData.phone && 'Phone',
                        !formData.dateOfBirth && 'Date of Birth',
                        !formData.gender && 'Gender',
                        !formData.nationality && 'Nationality',
                        !formData.race && 'Race',
                        !formData.religion && 'Religion',
                        formData.isMalaysianResident && !formData.icNumber && 'IC Number',
                        !formData.isMalaysianResident && !formData.passportNumber && 'Passport Number',
                        !formData.isMalaysianResident && !formData.passportExpiryDate && 'Passport Expiry Date'
                      ].filter(Boolean).join(', ')
                    }
                  </div>
                )}
                                 {currentStep === 2 && (
                   <div>
                     Missing fields: {
                       [
                         !formData.jobTitle && 'Job Title',
                         !formData.department && 'Department'
                       ].filter(Boolean).join(', ')
                     }
                   </div>
                 )}
                {currentStep === 3 && (
                  <div>
                    Missing fields: {
                      [
                        !formData.maritalStatus && 'Marital Status',
                        formData.maritalStatus === "Married" && formData.spouseWorking === undefined && 'Spouse Working Status',
                        formData.hasChildrenUnder18 && formData.numberOfChildren === 0 && 'Number of Children Below 18'
                      ].filter(Boolean).join(', ')
                    }
                  </div>
                )}
                {currentStep === 4 && (
                  <div>
                    Missing fields: {
                      [
                        !formData.epfNumber && 'EPF Number',
                        !formData.socsoNumber && 'SOCSO Number',
                        !formData.incomeTaxNumber && 'Income Tax Number'
                      ].filter(Boolean).join(', ')
                    }
                  </div>
                )}
                {currentStep === 5 && (
                  <div>
                    Missing fields: {
                      [
                        !formData.bankName && 'Bank Name',
                        !formData.bankAccountNumber && 'Bank Account Number'
                      ].filter(Boolean).join(', ')
                    }
                  </div>
                )}
                {currentStep === 6 && (
                  <div>
                    Missing fields: {
                      [
                        !formData.address && 'Address',
                        !formData.city && 'City',
                        !formData.state && 'State',
                        !formData.postcode && 'Postcode'
                      ].filter(Boolean).join(', ')
                    }
                  </div>
                )}
                                 {currentStep === 7 && (
                   <div>
                     Missing fields: {
                       [
                         !formData.emergencyContactRelation && 'Emergency Contact Relation',
                         !formData.emergencyContactPhone && 'Emergency Contact Phone'
                       ].filter(Boolean).join(', ')
                     }
                   </div>
                 )}
                 {currentStep === 8 && (
                   <div>
                     <p className="text-green-700">All information reviewed. Ready to submit!</p>
                   </div>
                 )}
               </div>
             </div>
           )}

          {/* Step Indicators */}
          <div className="flex justify-center space-x-2 pt-4">
            {Array.from({ length: totalSteps }, (_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full ${
                  i + 1 === currentStep
                    ? "bg-blue-600"
                    : i + 1 < currentStep
                    ? "bg-green-500"
                    : "bg-gray-300"
                }`}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
