
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { sendInvitationEmail } from "./onboardingService";
import { useCompanyData } from "@/hooks/useCompanyData";

export const useOnboardingInvitation = () => {
  const [isSendingInvitation, setIsSendingInvitation] = useState(false);
  const { toast } = useToast();
  const { currentCompany } = useCompanyData();

  const sendInvitation = async (email: string, fullName: string, employeeId?: string) => {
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

    if (!currentCompany?.code) {
      toast({
        title: "Company Required",
        description: "No company selected, cannot send invitation.",
        variant: "destructive",
      });
      return;
    }

    setIsSendingInvitation(true);
    
    try {
      await sendInvitationEmail(email, fullName, currentCompany.code, employeeId, window.location.origin);
      
      toast({
        title: "Invitation Sent",
        description: `An invitation email has been sent to ${email}. The employee can use this to register and access their account.`,
      });
    } catch (error) {
      console.error("Failed to send invitation:", error);
      toast({
        title: "Error",
        description: "Failed to send invitation email. Please try again.",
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
