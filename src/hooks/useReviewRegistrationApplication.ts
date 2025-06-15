
import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { RegistrationApplication } from "./useEmployeeRegistrationApplications";
import { showApproveToast, showRejectToast, showErrorToast } from "@/utils/registrationApplicationsToast";

export const useReviewRegistrationApplication = (currentCompany: any, fetchApplications: () => void, onApplicationProcessed?: () => void, setActionLoading?: (id: string | null) => void) => {
  const handleApprove = useCallback(async (application: RegistrationApplication) => {
    if (!currentCompany) return;
    setActionLoading?.(application.id);
    try {
      // Update application status to approved
      const { error: updateError } = await supabase
        .from('employee_registration_applications')
        .update({ 
          status: 'approved',
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', application.id);

      if (updateError) throw updateError;

      // Create employee record
      const appData = application.application_data || application;
      const { data: newEmployee, error: employeeError } = await supabase
        .from('employees')
        .insert([{
          company_id: currentCompany?.id,
          full_name: application.full_name,
          email: application.email,
          phone: application.phone,
          ic_number: appData.icNumber,
          passport_number: appData.passportNumber,
          date_of_birth: appData.dateOfBirth || null,
          gender: appData.gender,
          nationality: appData.nationality || 'Malaysian',
          marital_status: appData.maritalStatus,
          race: appData.race,
          religion: appData.religion,
          job_title: application.job_title,
          department: application.department,
          address: appData.address,
          city: appData.city,
          state: appData.state,
          postcode: appData.postcode,
          emergency_contact_name: appData.emergencyContactName,
          emergency_contact_relation: appData.emergencyContactRelation,
          emergency_contact_phone: appData.emergencyContactPhone,
          start_date: new Date().toISOString().split('T')[0],
          employment_type: 'Permanent'
        }])
        .select()
        .single();

      if (employeeError) {
        await supabase
          .from('employee_registration_applications')
          .update({ status: 'pending' })
          .eq('id', application.id);
        throw employeeError;
      }

      if (!newEmployee) throw new Error("Failed to create employee record and get the new ID.");

      // Send invitation email to the employee with company code
      try {
        await supabase.functions.invoke('send-signup-email', {
          body: {
            email: application.email,
            firstName: application.full_name.split(' ')[0] || application.full_name,
            lastName: application.full_name.split(' ').slice(1).join(' ') || '',
            companyCode: currentCompany?.code,
            employeeId: newEmployee.id,
            siteUrl: window.location.origin
          }
        });
      } catch (emailError) {
        console.error('Error sending invitation email:', emailError);
      }

      showApproveToast(application.full_name);
      fetchApplications();
      onApplicationProcessed?.();

    } catch (error) {
      showErrorToast("Failed to approve application. Please try again.");
    } finally {
      setActionLoading?.(null);
    }
  }, [currentCompany, fetchApplications, onApplicationProcessed, setActionLoading]);

  const handleReject = useCallback(async (application: RegistrationApplication) => {
    setActionLoading?.(application.id);
    try {
      const { error } = await supabase
        .from('employee_registration_applications')
        .update({ 
          status: 'rejected',
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', application.id);

      if (error) throw error;

      showRejectToast(application.full_name);
      fetchApplications();
      onApplicationProcessed?.();

    } catch (error) {
      showErrorToast("Failed to reject application. Please try again.");
    } finally {
      setActionLoading?.(null);
    }
  }, [fetchApplications, onApplicationProcessed, setActionLoading]);

  return { handleApprove, handleReject };
};
