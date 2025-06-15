import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCompanyData } from "@/hooks/useCompanyData";
import { useToast } from "@/hooks/use-toast";

export interface RegistrationApplication {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  job_title: string;
  department: string;
  company_code: string;
  status: string;
  created_at: string;
  application_data: any;
}

export const useEmployeeRegistrationApplications = (onApplicationProcessed?: () => void) => {
  const [applications, setApplications] = useState<RegistrationApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { currentCompany } = useCompanyData();
  const { toast } = useToast();

  const fetchApplications = useCallback(async () => {
    if (!currentCompany) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('employee_registration_applications')
        .select('*')
        .eq('company_code', currentCompany.code)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching registration applications:', error);
        toast({
          title: "Error",
          description: "Failed to fetch registration applications.",
          variant: "destructive",
        });
        return;
      }

      setApplications(data || []);
    } catch (error) {
      console.error('Failed to fetch registration applications:', error);
      toast({
        title: "Error",
        description: "Failed to fetch registration applications.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [currentCompany, toast]);

  const handleApprove = useCallback(async (application: RegistrationApplication) => {
    if (!currentCompany) return;
    setActionLoading(application.id);
    
    try {
      // Update application status to approved
      const { error: updateError } = await supabase
        .from('employee_registration_applications')
        .update({ 
          status: 'approved',
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', application.id);

      if (updateError) {
        throw updateError;
      }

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
          start_date: new Date().toISOString().split('T')[0], // Set start date to today
          employment_type: 'Permanent'
        }])
        .select()
        .single();

      if (employeeError) {
        console.error('Error creating employee:', employeeError);
        // Revert application status if employee creation fails
        await supabase
          .from('employee_registration_applications')
          .update({ status: 'pending' })
          .eq('id', application.id);
        throw employeeError;
      }

      if (!newEmployee) {
        throw new Error("Failed to create employee record and get the new ID.");
      }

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
        // Don't fail the whole process if email fails
      }

      toast({
        title: "Application Approved",
        description: `${application.full_name} has been approved and added as an employee. An invitation email has been sent.`,
      });

      // Refresh applications
      fetchApplications();
      onApplicationProcessed?.();

    } catch (error) {
      console.error('Failed to approve application:', error);
      toast({
        title: "Error",
        description: "Failed to approve application. Please try again.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  }, [currentCompany, toast, fetchApplications, onApplicationProcessed]);

  const handleReject = useCallback(async (application: RegistrationApplication) => {
    setActionLoading(application.id);
    
    try {
      const { error } = await supabase
        .from('employee_registration_applications')
        .update({ 
          status: 'rejected',
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', application.id);

      if (error) {
        throw error;
      }

      toast({
        title: "Application Rejected",
        description: `Registration application for ${application.full_name} has been rejected.`,
      });

      // Refresh applications
      fetchApplications();
      onApplicationProcessed?.();

    } catch (error) {
      console.error('Failed to reject application:', error);
      toast({
        title: "Error",
        description: "Failed to reject application. Please try again.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  }, [toast, fetchApplications, onApplicationProcessed]);

  useEffect(() => {
    if (currentCompany) {
      fetchApplications();
    }
  }, [currentCompany, fetchApplications]);

  return { applications, isLoading, actionLoading, handleApprove, handleReject };
};
