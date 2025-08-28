import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCompanyData } from "@/hooks/useCompanyData";
import { useToast } from "@/hooks/use-toast";

export interface EmployeeRegistrationApplication {
  id: string;
  company_code: string;
  email: string;
  full_name: string;
  phone: string;
  ic_number?: string;
  passport_number?: string;
  date_of_birth?: string;
  gender?: string;
  nationality?: string;
  marital_status?: string;
  race?: string;
  religion?: string;
  job_title?: string;
  department?: string;
  address?: string;
  city?: string;
  state?: string;
  postcode?: string;
  emergency_contact_name?: string;
  emergency_contact_relation?: string;
  emergency_contact_phone?: string;
  application_data: {
    // All the form data including MTD-related information
    isMalaysianResident: boolean;
    spouseWorking?: boolean;
    spouseDisabled?: boolean;
    hasChildrenUnder18: boolean;
    numberOfChildren: number;
    childrenInHigherEducation?: number;
    hasDisabledChildren: boolean;
    disabledChildrenCount?: number;
    disabledChildrenInHigherEducation?: number;
    epfNumber: string;
    socsoNumber: string;
    incomeTaxNumber: string;
    zakatNumber?: string;
    isDisabled: boolean;
    bankName: string;
    bankAccountNumber: string;
    [key: string]: any; // Allow for additional fields
  };
  status: string;
  created_at: string;
  reviewed_by?: string;
  reviewed_at?: string;
}

export const useEmployeeRegistrationApplications = (onApplicationApproved?: () => void) => {
  const [applications, setApplications] = useState<EmployeeRegistrationApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { currentCompany } = useCompanyData();
  const { toast } = useToast();

  const fetchApplications = useCallback(async () => {
    if (!currentCompany) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('employee_registration_applications')
        .select('*')
        .eq('company_code', currentCompany.code)
        .in('status', ['pending'])
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching employee registration applications:', error);
        toast({ title: "Error", description: "Failed to fetch applications.", variant: "destructive" });
        return;
      }
      setApplications(data || []);
    } catch (error) {
      console.error('Failed to fetch employee registration applications:', error);
      toast({ title: "Error", description: "Failed to fetch applications.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [currentCompany, toast]);

  useEffect(() => {
    if (currentCompany) {
      fetchApplications();
    }
  }, [currentCompany, fetchApplications]);

  const handleApprove = useCallback(async (application: EmployeeRegistrationApplication) => {
    if (!currentCompany) return;
    setActionLoading(application.id);
    
    try {
      // Create employee record with all the registration data
      const { data: newEmployee, error: employeeError } = await supabase
        .from('employees')
        .insert([{
          company_id: currentCompany.id,
          full_name: application.full_name,
          email: application.email,
          phone: application.phone,
          ic_number: application.ic_number,
          passport_number: application.passport_number,
          date_of_birth: application.date_of_birth,
          gender: application.gender,
          nationality: application.nationality,
          marital_status: application.marital_status,
          race: application.race,
          religion: application.religion,
          job_title: application.job_title,
          department: application.department,
          address: application.address,
          city: application.city,
          state: application.state,
          postcode: application.postcode,
          emergency_contact_name: application.emergency_contact_name,
          emergency_contact_relation: application.emergency_contact_relation,
          emergency_contact_phone: application.emergency_contact_phone,
          // MTD-related fields
          spouse_is_working: application.application_data.spouseWorking,
          spouse_disabled: application.application_data.spouseDisabled,
          has_children_under_18: application.application_data.hasChildrenUnder18,
          number_of_children: application.application_data.numberOfChildren,
          children_studying_8k: application.application_data.childrenInHigherEducation,
          has_disabled_children: application.application_data.hasDisabledChildren,
          disabled_children: application.application_data.disabledChildrenCount,
          disabled_children_studying: application.application_data.disabledChildrenInHigherEducation,
          // Government numbers
          epf_number: application.application_data.epfNumber,
          socso_number: application.application_data.socsoNumber,
          tax_number: application.application_data.incomeTaxNumber,
          zakat_number: application.application_data.zakatNumber,
          is_disabled: application.application_data.isDisabled,
          // Banking information
          bank_name: application.application_data.bankName,
          account_number: application.application_data.bankAccountNumber,
          // Employment details
          start_date: new Date().toISOString().split('T')[0], // Default to today
          employment_type: 'full_time', // Default value
          status: 'active'
        }])
        .select()
        .single();

      if (employeeError) throw employeeError;

      if (!newEmployee) {
        throw new Error("Failed to create employee record and get the new ID.");
      }

      // Update application status
      const { error: updateError } = await supabase
        .from('employee_registration_applications')
        .update({ 
          status: 'approved',
          reviewed_by: (await supabase.auth.getUser()).data.user?.id,
          reviewed_at: new Date().toISOString()
        })
        .eq('id', application.id);

      if (updateError) throw updateError;

      toast({
        title: "Success!",
        description: `Employee ${application.full_name} has been approved and added to the system.`,
      });

      onApplicationApproved?.();
      fetchApplications(); // Refresh the list
    } catch (error) {
      console.error('Error approving application:', error);
      toast({ 
        title: "Error", 
        description: "Failed to approve application. Please try again.", 
        variant: "destructive" 
      });
    } finally {
      setActionLoading(null);
    }
  }, [currentCompany, toast, onApplicationApproved, fetchApplications]);

  const handleReject = useCallback(async (application: EmployeeRegistrationApplication) => {
    if (!currentCompany) return;
    setActionLoading(application.id);
    
    try {
      const { error: updateError } = await supabase
        .from('employee_registration_applications')
        .update({ 
          status: 'rejected',
          reviewed_by: (await supabase.auth.getUser()).data.user?.id,
          reviewed_at: new Date().toISOString()
        })
        .eq('id', application.id);

      if (updateError) throw updateError;

      toast({
        title: "Application Rejected",
        description: `Employee registration for ${application.full_name} has been rejected.`,
      });

      fetchApplications(); // Refresh the list
    } catch (error) {
      console.error('Error rejecting application:', error);
      toast({ 
        title: "Error", 
        description: "Failed to reject application. Please try again.", 
        variant: "destructive" 
      });
    } finally {
      setActionLoading(null);
    }
  }, [currentCompany, toast, fetchApplications]);

  const updateApplication = useCallback(async (applicationId: string, updates: Partial<EmployeeRegistrationApplication>) => {
    try {
      const { error: updateError } = await supabase
        .from('employee_registration_applications')
        .update(updates)
        .eq('id', applicationId);

      if (updateError) throw updateError;

      toast({
        title: "Success!",
        description: "Application details have been updated.",
      });

      fetchApplications(); // Refresh the list
      return true;
    } catch (error) {
      console.error('Error updating application:', error);
      toast({ 
        title: "Error", 
        description: "Failed to update application. Please try again.", 
        variant: "destructive" 
      });
      return false;
    }
  }, [toast, fetchApplications]);

  return {
    applications,
    isLoading,
    actionLoading,
    handleApprove,
    handleReject,
    updateApplication,
    refreshApplications: fetchApplications
  };
};
