
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { sendInvitationEmail } from "./onboardingService";
import { useCompanyData } from "@/hooks/useCompanyData";
import { supabase } from "@/integrations/supabase/client";

export const useOnboardingInvitation = (onInvitationSent?: () => void) => {
  const [isSendingInvitation, setIsSendingInvitation] = useState(false);
  const { toast } = useToast();
  const { currentCompany } = useCompanyData();

  const sendInvitation = async (email: string, fullName: string) => {
    if (!email) {
      toast({
        title: "Email Required",
        description: "Please provide an email address to send the invitation.",
        variant: "destructive",
      });
      return;
    }

    if (!fullName) {
      toast({
        title: "Name Required",
        description: "Please provide the employee's full name before sending the invitation.",
        variant: "destructive",
      });
      return;
    }
    
    if (!currentCompany) {
        toast({
            title: "Error",
            description: "No active company selected. Please select a company first.",
            variant: "destructive",
        });
        return;
    }

    setIsSendingInvitation(true);
    
    try {
      // 1. Create a minimal employee record first
      const { data: newEmployee, error: createError } = await supabase
        .from('employees')
        .insert({
          full_name: fullName,
          email: email,
          company_id: currentCompany.id,
          job_title: 'Invited', // Default value
          department: 'Unassigned', // Default value
          start_date: new Date().toISOString().split('T')[0], // Default value
        })
        .select('id')
        .single();
      
      if (createError) throw createError;
      if (!newEmployee) throw new Error("Failed to create employee record.");

      // 2. Send invitation email with employeeId to link the user
      await sendInvitationEmail(
        email, 
        fullName, 
        currentCompany.code, 
        newEmployee.id, 
        window.location.origin
      );
      
      toast({
        title: "Invitation Sent",
        description: `An invitation email has been sent to ${email}. The employee can use this to register and access their account.`,
      });

      onInvitationSent?.();
    } catch (error: any) {
      console.error("Failed to send invitation:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to send invitation email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSendingInvitation(false);
    }
  };

  return {
    sendInvitation,
    isSendingInvitation
  };
};
