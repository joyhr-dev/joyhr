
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
    console.log('🎯 sendInvitation called with:', { email, fullName });
    
    if (!email || !fullName) {
      console.log('❌ Missing email or fullName');
      toast({
        title: "Missing Information",
        description: "Please provide both email and full name.",
        variant: "destructive",
      });
      return;
    }

    if (!currentCompany) {
      console.log('❌ No current company');
      toast({
        title: "Error",
        description: "No company selected. Please contact your administrator.",
        variant: "destructive",
      });
      return;
    }

    console.log('🏢 Current company:', currentCompany);
    setIsSendingInvitation(true);

    try {
      console.log('🔐 Checking user authentication...');
      // Check if user has admin privileges
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        console.error('❌ User not authenticated');
        throw new Error("User not authenticated");
      }

      console.log('👤 User authenticated:', user.id);
      console.log('🔍 Checking user role...');
      
      const { data: userRole } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

      console.log('👑 User role:', userRole);
      const canInviteDirectly = userRole?.role === 'company_admin' || userRole?.role === 'hr_admin';
      console.log('✅ Can invite directly:', canInviteDirectly);

      if (canInviteDirectly) {
        // Send direct invitation for admin users
        console.log('📧 Sending direct invitation...');
        await sendInvitationEmail(email, fullName, currentCompany.code);
        
        console.log('✅ Invitation sent successfully');
        toast({
          title: "Invitation Sent",
          description: `Invitation has been sent to ${email}. They will receive an email with registration instructions.`,
        });
      } else {
        console.log('📝 Creating onboarding application for non-admin user...');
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
