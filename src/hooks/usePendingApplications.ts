import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCompanyData } from "@/hooks/useCompanyData";
import { useToast } from "@/hooks/use-toast";

export interface OnboardingApplication {
  id: string;
  full_name: string;
  job_title: string;
  department: string;
  email: string;
  phone: string;
  start_date: string;
  status: string;
  created_at: string;
  submitted_by: string;
}

export const usePendingApplications = (onApplicationApproved?: () => void) => {
  const [applications, setApplications] = useState<OnboardingApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { currentCompany } = useCompanyData();
  const { toast } = useToast();

  const fetchApplications = useCallback(async () => {
    if (!currentCompany) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('onboarding_applications')
        .select('*')
        .eq('company_id', currentCompany.id)
        .in('status', ['pending'])
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching applications:', error);
        toast({ title: "Error", description: "Failed to fetch applications.", variant: "destructive" });
        return;
      }
      setApplications(data || []);
    } catch (error) {
      console.error('Failed to fetch applications:', error);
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

  const handleApprove = useCallback(async (application: OnboardingApplication) => {
    if (!currentCompany) return;
    setActionLoading(application.id);
    
    try {
      // Create employee record
      const { data: newEmployee, error: employeeError } = await supabase
        .from('employees')
        .insert([{
          company_id: currentCompany.id,
          full_name: application.full_name,
          job_title: application.job_title,
          department: application.department,
          email: application.email,
          phone: application.phone,
          start_date: application.start_date,
        }])
        .select()
        .single();

      if (employeeError) throw employeeError;

      if (!newEmployee) {
        throw new Error("Failed to create employee record and get the new ID.");
      }

      // Update application status
      const { error: updateError } = await supabase
        .from('onboarding_applications')
        .update({ 
          status: 'approved',
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', application.id);

      if (updateError) throw updateError;

      // Send invitation email
      try {
        await supabase.functions.invoke('send-signup-email', {
          body: {
            email: application.email,
            firstName: application.full_name.split(' ')[0] || application.full_name,
            lastName: application.full_name.split(' ').slice(1).join(' ') || '',
            companyCode: currentCompany.code,
            employeeId: newEmployee.id,
            siteUrl: window.location.origin
          }
        });
      } catch (emailError) {
        console.error('Error sending invitation email:', emailError);
      }

      toast({
        title: "Application Approved",
        description: `${application.full_name} has been added as an employee and will receive an invitation email.`,
      });

      fetchApplications();
      onApplicationApproved?.();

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
  }, [currentCompany, toast, fetchApplications, onApplicationApproved]);

  const handleReject = useCallback(async (application: OnboardingApplication) => {
    setActionLoading(application.id);
    
    try {
      const { error } = await supabase
        .from('onboarding_applications')
        .update({ 
          status: 'rejected',
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', application.id);

      if (error) throw error;

      toast({
        title: "Application Rejected",
        description: `Application for ${application.full_name} has been rejected.`,
      });

      fetchApplications();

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
  }, [toast, fetchApplications]);

  return { applications, isLoading, actionLoading, handleApprove, handleReject };
};
