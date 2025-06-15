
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
  
  const companyCode = searchParams.get('company');
  const employeeId = searchParams.get('employee_id');

  useEffect(() => {
    if (employeeId) {
      setIsVerifyingAuth(true);
      const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session) {
          authListener?.subscription.unsubscribe();
          
          const { data, error } = await supabase
            .from('employees')
            .select('full_name, email')
            .eq('id', employeeId)
            .single();

          if (error || !data) {
            toast({ title: "Invalid Invitation", description: "The invitation link is invalid or has expired.", variant: "destructive" });
            navigate('/auth');
          } else {
            setInitialData({
              fullName: data.full_name || '',
              email: data.email || '',
            });
            setIsVerifyingAuth(false);
          }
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
    } else {
      setIsVerifyingAuth(false);
    }
  }, [employeeId, navigate, toast]);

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
    />
  );
};

export default EmployeeRegistration;
