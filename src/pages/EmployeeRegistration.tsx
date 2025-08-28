
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { RegistrationFormData } from "@/types/employee-registration";
import { VerifyingInvitation } from "@/components/employee-registration/VerifyingInvitation";
import { InvalidLink } from "@/components/employee-registration/InvalidLink";
import { RegistrationSuccess } from "@/components/employee-registration/RegistrationSuccess";
import { RegistrationForm } from "@/components/employee-registration/RegistrationForm";

const EmployeeRegistration = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isVerifyingAuth, setIsVerifyingAuth] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [initialData, setInitialData] = useState<Partial<RegistrationFormData>>({});
  const [companyCode, setCompanyCode] = useState<string | null>(null);
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  
  const token = searchParams.get('token');
  const legacyCompanyCode = searchParams.get('company');
  const legacyEmployeeId = searchParams.get('employee_id');

  useEffect(() => {
    const verifyInvitation = async () => {
      try {
        if (token) {
          // New token-based invitation system
          console.log("🔐 Verifying invitation token:", token);
          
          const { data, error } = await supabase.functions.invoke('verify-invitation-token', {
            body: { token }
          });

          if (error || !data?.success) {
            console.error("❌ Token verification failed:", error || data?.error);
            toast({
              title: "Invalid Invitation",
              description: "The invitation link is invalid or has expired. Please contact your HR administrator for a new invitation.",
              variant: "destructive",
            });
            navigate('/auth');
            return;
          }

          const invitationData = data.data;
          console.log("✅ Token verified successfully:", invitationData);
          
          // Set company and employee info
          setCompanyCode(invitationData.companyCode);
          setEmployeeId(invitationData.employeeId || null);
          
          // Auto-fill the form with invitation data
          setInitialData({
            email: invitationData.email,
            fullName: invitationData.fullName,
          });
          
          setIsVerifyingAuth(false);
          
        } else if (legacyEmployeeId) {
          // Legacy employee_id flow (existing employees)
          console.log("🔄 Using legacy employee_id flow");
          setEmployeeId(legacyEmployeeId);
          setIsVerifyingAuth(true);
          
          const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
            if (session) {
              authListener?.subscription.unsubscribe();
              
              const { data, error } = await supabase
                .from('employees')
                .select('full_name, email, company_id')
                .eq('id', legacyEmployeeId)
                .single();

              if (error || !data) {
                toast({ 
                  title: "Invalid Invitation", 
                  description: "The invitation link is invalid or has expired.", 
                  variant: "destructive" 
                });
                navigate('/auth');
                return;
              }
              
              // Get company code
              const { data: company } = await supabase
                .from('companies')
                .select('code')
                .eq('id', data.company_id)
                .single();
              
              setCompanyCode(company?.code || null);
              setInitialData({
                fullName: data.full_name || '',
                email: data.email || '',
              });
              setIsVerifyingAuth(false);
            }
          });
          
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
          
        } else if (legacyCompanyCode) {
          // Legacy company code flow (new employees)
          console.log("🔄 Using legacy company code flow");
          setCompanyCode(legacyCompanyCode);
          setIsVerifyingAuth(false);
          // The form will be empty and ready for the employee to fill out
          
        } else {
          // No valid invitation parameters
          console.log("❌ No valid invitation parameters found");
          setIsVerifyingAuth(false);
        }
      } catch (error) {
        console.error("💥 Error verifying invitation:", error);
        toast({
          title: "Verification Error",
          description: "There was an error verifying your invitation. Please try again or contact your HR administrator.",
          variant: "destructive",
        });
        navigate('/auth');
      }
    };

    verifyInvitation();
  }, [token, legacyCompanyCode, legacyEmployeeId, navigate, toast]);

  // Debug logging
  console.log('EmployeeRegistration Debug:', { 
    token, 
    legacyCompanyCode, 
    legacyEmployeeId, 
    companyCode, 
    employeeId, 
    isVerifyingAuth, 
    isSubmitted,
    initialData 
  });

  if (isVerifyingAuth) {
    return <VerifyingInvitation />;
  }

  if (isSubmitted) {
    return <RegistrationSuccess employeeId={employeeId} />;
  }

  if (!companyCode && !employeeId) {
    return <InvalidLink />;
  }

  return (
    <RegistrationForm
      companyCode={companyCode}
      employeeId={employeeId}
      initialData={initialData}
      onSubmitted={() => setIsSubmitted(true)}
      token={token}
    />
  );
};

export default EmployeeRegistration;
