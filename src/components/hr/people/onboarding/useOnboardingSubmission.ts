
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useEmployees, type EmployeeFormData } from "@/hooks/useEmployees";
import { useToast } from "@/hooks/use-toast";
import { useCompanyData } from "@/hooks/useCompanyData";
import { saveOnboardingApplication, sendInvitationEmail } from "./onboardingService";
import { AllowanceService } from "@/services/allowance-service";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface UseOnboardingSubmissionProps {
  user: User;
  onEmployeeAdded?: () => void;
}

export const useOnboardingSubmission = ({ user, onEmployeeAdded }: UseOnboardingSubmissionProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { createEmployee, isLoading } = useEmployees();
  const { toast } = useToast();
  const { currentCompany } = useCompanyData();

  const handleSubmit = async (formData: EmployeeFormData, resetForm: () => void) => {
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
      const { data: userRole } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

      const canCreateDirectly = userRole?.role === 'company_admin' || userRole?.role === 'hr_admin';

      if (canCreateDirectly) {
        // Create employee directly and send invitation
        const employeeData = await createEmployee(formData);
        
        if (employeeData && employeeData[0]) {
          const employeeId = employeeData[0].id;
          
          // Save allowances if any are specified
          if (formData.allowanceEntries && formData.allowanceEntries.length > 0 && currentCompany?.id) {
            try {
              const today = new Date().toISOString().split('T')[0];
              for (const allowance of formData.allowanceEntries) {
                if (allowance.allowance_type_id && allowance.amount > 0) {
                  await AllowanceService.addEmployeeAllowance({
                    employee_id: employeeId,
                    company_id: currentCompany.id,
                    allowance_type_id: allowance.allowance_type_id,
                    amount: allowance.amount,
                    effective_date: allowance.effective_date || today,
                    is_active: true
                  });
                }
              }
            } catch (error) {
              console.error('Error saving allowances:', error);
              // Don't fail the entire onboarding if allowances fail
              toast({
                title: "Warning",
                description: "Employee created but some allowances may not have been saved. Please check and add manually if needed.",
                variant: "destructive",
              });
            }
          }
          
          // Use the created employee's ID for the invitation
          await sendInvitationEmail(
            formData.email,
            formData.fullName,
            currentCompany.code,
            employeeId // Pass the actual employee ID
          );
        } else {
          // Fallback if no employee ID is returned
          await sendInvitationEmail(
            formData.email,
            formData.fullName,
            currentCompany.code
          );
        }
      } else {
        // Save as pending application for review - this creates the onboarding application
        await saveOnboardingApplication({
          ...formData,
          submittedBy: user.id,
          companyId: currentCompany.id
        });

        toast({
          title: "Application Submitted",
          description: "The onboarding application has been submitted for review. HR admins will be notified.",
        });
      }
      
      resetForm();
      onEmployeeAdded?.();
      
    } catch (error) {
      console.error("Failed to complete onboarding:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    handleSubmit,
    isSubmitting: isSubmitting || isLoading
  };
};
