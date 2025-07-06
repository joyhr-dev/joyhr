
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCompanyData } from "@/hooks/useCompanyData";
import { saveOnboardingApplication, sendInvitationEmail } from "./onboardingService";

export const useOnboardingInvitation = (onEmployeeAdded?: () => void) => {
  const [isSendingInvitation, setIsSendingInvitation] = useState(false);
  const { toast } = useToast();
  const { currentCompany } = useCompanyData();

  const sendInvitation = async (email: string, fullName: string) => {
    if (!email || !fullName) {
      toast({
        title: "Missing Information",
        description: "Please provide both email and full name.",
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

    setIsSendingInvitation(true);

    try {
      // Check if user has admin privileges
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error("User not authenticated");
      }

      const { data: userRole } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

      const canInviteDirectly = userRole?.role === 'company_admin' || userRole?.role === 'hr_admin';

      if (canInviteDirectly) {
        // Send direct invitation for admin users
        await sendInvitationEmail(email, fullName, currentCompany.code);
        
        toast({
          title: "Invitation Sent",
          description: `Invitation has been sent to ${email}. They will receive an email with registration instructions.`,
        });
      } else {
        // Create onboarding application for non-admin users
        const basicFormData = {
          fullName,
          email,
          jobTitle: "To be assigned", // Required field
          department: "To be assigned", // Required field
          startDate: new Date().toISOString().split('T')[0], // Required field
          // Set other required fields to default values
          icNumber: "",
          passportNumber: "",
          dateOfBirth: "",
          gender: "",
          nationality: "Malaysian",
          maritalStatus: "",
          race: "",
          religion: "",
          employeeId: "",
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
          emergencyContactName: "",
          emergencyContactRelation: "",
          emergencyContactPhone: "",
          bankName: "",
          accountNumber: "",
          basicSalary: "",
          allowances: "",
        };

        await saveOnboardingApplication({
          ...basicFormData,
          submittedBy: user.id,
          companyId: currentCompany.id
        });

        toast({
          title: "Application Submitted",
          description: "The invitation request has been submitted for review. HR admins will be notified.",
        });
      }

      onEmployeeAdded?.();
      
    } catch (error: any) {
      console.error("Failed to send invitation:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to send invitation. Please try again.",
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
