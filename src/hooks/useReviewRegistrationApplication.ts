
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

      // For now, just create the employee record
      // User account creation will be handled separately when needed
      console.log('Employee record created successfully:', newEmployee.id);

      showApproveToast(`${application.full_name} has been approved and added to the employee directory. A user account will be created when they first log in.`);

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
