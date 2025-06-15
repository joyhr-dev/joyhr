import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, CheckCircle, Loader2, Building2 } from "lucide-react";

interface RegistrationFormData {
  email: string;
  fullName: string;
  phone: string;
  icNumber: string;
  passportNumber: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  maritalStatus: string;
  race: string;
  religion: string;
  jobTitle: string;
  department: string;
  address: string;
  city: string;
  state: string;
  postcode: string;
  emergencyContactName: string;
  emergencyContactRelation: string;
  emergencyContactPhone: string;
}

const EmployeeRegistration = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifyingAuth, setIsVerifyingAuth] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const totalSteps = 4;

  // Get company code and employeeId from URL parameters
  const companyCode = searchParams.get('company');
  const employeeId = searchParams.get('employee_id');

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
  });

  const updateFormData = useCallback((updates: Partial<RegistrationFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  }, []);

  useEffect(() => {
    if (employeeId) {
      const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
        // This listener will fire when the user is signed in via the magic link.
        if (session) {
          authListener?.subscription.unsubscribe(); // We have a session, we don't need to listen anymore.
          
          const { data, error } = await supabase
            .from('employees')
            .select('full_name, email')
            .eq('id', employeeId)
            .single();

          if (error || !data) {
            toast({ title: "Invalid Invitation", description: "The invitation link is invalid or has expired.", variant: "destructive" });
            navigate('/auth');
          } else {
            updateFormData({
              fullName: data.full_name || '',
              email: data.email || '',
            });
            setIsVerifyingAuth(false);
          }
        }
      });
      
      // Failsafe in case the auth event doesn't fire.
      const timer = setTimeout(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
          if (!session) {
            setIsVerifyingAuth(false);
            toast({
              title: 'Authentication Failed',
              description: 'Could not sign you in. The invitation link may have expired or there was a network issue.',
              variant: 'destructive',
            });
            navigate('/auth');
          }
        });
      }, 5000);

      return () => {
        authListener?.subscription.unsubscribe();
        clearTimeout(timer);
      };
    } else {
      // If not a direct invite, we don't need to check for auth.
      setIsVerifyingAuth(false);
    }
  }, [employeeId, navigate, toast, updateFormData]);

  if (isVerifyingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center p-4 text-center">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
        <h2 className="text-xl font-semibold text-gray-700">Verifying your invitation...</h2>
        <p className="text-gray-500">Please wait a moment.</p>
      </div>
    );
  }

  // Show error if no company code or employeeId provided
  if (!companyCode && !employeeId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="mb-4">
              <Building2 className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Invalid Registration Link</h2>
              <p className="text-gray-600 mb-6">
                This registration link is invalid or expired. Please contact your HR department for a new invitation link.
              </p>
            </div>
            <Button onClick={() => navigate('/auth')} className="w-full">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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
        // This is a direct invitation flow, update the existing employee record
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
        setIsSubmitted(true);
      } else {
        // This is the public registration application flow
        console.log('Submitting registration with company code:', companyCode);
        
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

        if (error) {
          console.error('Registration submission error:', error);
          throw error;
        }

        console.log('Registration submitted successfully');
        setIsSubmitted(true);
        toast({
          title: "Application Submitted",
          description: "Your employee registration has been submitted successfully. The HR team will review your application and notify you once it's approved.",
        });
      }
    } catch (error: any) {
      console.error('Registration error:', error);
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

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="mb-4">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {employeeId ? "Profile Complete!" : "Application Submitted!"}
              </h2>
              <p className="text-gray-600 mb-6">
                {employeeId
                  ? "Your employee profile is now complete. You can now proceed to your dashboard."
                  : "Your employee registration application has been submitted successfully. The HR team will review your application and notify you once it's approved."
                }
              </p>
            </div>
            <Button 
              onClick={() => navigate(employeeId ? '/app' : '/auth')} 
              className="w-full"
            >
              {employeeId ? "Go to Dashboard" : "Return to Login"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => updateFormData({ fullName: e.target.value })}
                placeholder="Enter your full name"
                required
                disabled={!!employeeId}
              />
            </div>
            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => updateFormData({ email: e.target.value })}
                placeholder="Enter your email address"
                required
                disabled={!!employeeId}
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => updateFormData({ phone: e.target.value })}
                placeholder="Enter your phone number"
                required
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="icNumber">IC Number</Label>
              <Input
                id="icNumber"
                value={formData.icNumber}
                onChange={(e) => updateFormData({ icNumber: e.target.value })}
                placeholder="Enter your IC number"
              />
            </div>
            <div>
              <Label htmlFor="passportNumber">Passport Number</Label>
              <Input
                id="passportNumber"
                value={formData.passportNumber}
                onChange={(e) => updateFormData({ passportNumber: e.target.value })}
                placeholder="Enter your passport number"
              />
            </div>
            <div>
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => updateFormData({ dateOfBirth: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="gender">Gender</Label>
              <Select value={formData.gender} onValueChange={(value) => updateFormData({ gender: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="nationality">Nationality</Label>
              <Input
                id="nationality"
                value={formData.nationality}
                onChange={(e) => updateFormData({ nationality: e.target.value })}
                placeholder="Nationality"
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="jobTitle">Job Title *</Label>
              <Input
                id="jobTitle"
                value={formData.jobTitle}
                onChange={(e) => updateFormData({ jobTitle: e.target.value })}
                placeholder="Enter your job title"
                required
              />
            </div>
            <div>
              <Label htmlFor="department">Department *</Label>
              <Input
                id="department"
                value={formData.department}
                onChange={(e) => updateFormData({ department: e.target.value })}
                placeholder="Enter your department"
                required
              />
            </div>
            <div>
              <Label htmlFor="emergencyContactName">Emergency Contact Name</Label>
              <Input
                id="emergencyContactName"
                value={formData.emergencyContactName}
                onChange={(e) => updateFormData({ emergencyContactName: e.target.value })}
                placeholder="Emergency contact name"
              />
            </div>
            <div>
              <Label htmlFor="emergencyContactRelation">Emergency Contact Relation</Label>
              <Input
                id="emergencyContactRelation"
                value={formData.emergencyContactRelation}
                onChange={(e) => updateFormData({ emergencyContactRelation: e.target.value })}
                placeholder="Relationship to emergency contact"
              />
            </div>
            <div>
              <Label htmlFor="emergencyContactPhone">Emergency Contact Phone</Label>
              <Input
                id="emergencyContactPhone"
                value={formData.emergencyContactPhone}
                onChange={(e) => updateFormData({ emergencyContactPhone: e.target.value })}
                placeholder="Emergency contact phone number"
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="address">Address *</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => updateFormData({ address: e.target.value })}
                placeholder="Enter your full address"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => updateFormData({ city: e.target.value })}
                  placeholder="City"
                  required
                />
              </div>
              <div>
                <Label htmlFor="state">State *</Label>
                <Input
                  id="state"
                  value={formData.state}
                  onChange={(e) => updateFormData({ state: e.target.value })}
                  placeholder="State"
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="postcode">Postcode</Label>
              <Input
                id="postcode"
                value={formData.postcode}
                onChange={(e) => updateFormData({ postcode: e.target.value })}
                placeholder="Postcode"
              />
            </div>
          </div>
        );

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
            
            {/* Progress bar */}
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

export default EmployeeRegistration;
