import { supabase } from "@/integrations/supabase/client";
import { type EmployeeFormData } from "@/hooks/useEmployees";

interface OnboardingApplicationData extends EmployeeFormData {
  submittedBy: string;
  companyId: string;
}

export const saveOnboardingApplication = async (applicationData: OnboardingApplicationData) => {
  try {
    const { error } = await supabase
      .from('onboarding_applications')
      .insert({
        company_id: applicationData.companyId,
        full_name: applicationData.fullName,
        ic_number: applicationData.icNumber,
        passport_number: applicationData.passportNumber,
        date_of_birth: applicationData.dateOfBirth,
        gender: applicationData.gender,
        nationality: applicationData.nationality,
        marital_status: applicationData.maritalStatus,
        race: applicationData.race,
        religion: applicationData.religion,
        employee_id: applicationData.employeeId,
        job_title: applicationData.jobTitle,
        department: applicationData.department,
        start_date: applicationData.startDate,
        employment_type: applicationData.employmentType,
        probation_period: parseInt(applicationData.probationPeriod || "3"),
        reporting_manager: applicationData.reportingManager,
        work_location: applicationData.workLocation,
        epf_number: applicationData.epfNumber,
        socso_number: applicationData.socsoNumber,
        eis_number: applicationData.eisNumber,
        tax_number: applicationData.taxNumber,
        address: applicationData.address,
        city: applicationData.city,
        state: applicationData.state,
        postcode: applicationData.postcode,
        phone: applicationData.phone,
        email: applicationData.email,
        emergency_contact_name: applicationData.emergencyContactName,
        emergency_contact_relation: applicationData.emergencyContactRelation,
        emergency_contact_phone: applicationData.emergencyContactPhone,
        bank_name: applicationData.bankName,
        account_number: applicationData.accountNumber,
        basic_salary: applicationData.basicSalary ? parseFloat(applicationData.basicSalary) : null,
        allowances: applicationData.allowances ? parseFloat(applicationData.allowances) : null,
        application_data: applicationData as any,
        submitted_by: applicationData.submittedBy,
        status: 'pending'
      });

    if (error) {
      console.error('Error saving onboarding application:', error);
      throw error;
    }
  } catch (error) {
    console.error('Failed to save onboarding application:', error);
    throw error;
  }
};

export const sendInvitationEmail = async (email: string, fullName: string, companyCode: string, employeeId?: string, siteUrl?: string) => {
  if (!email) {
    throw new Error("Email address is required to send invitation");
  }
  if (!companyCode) {
    throw new Error("Company code is required to invite employee.");
  }

  try {
    const { error } = await supabase.functions.invoke('send-signup-email', {
      body: {
        email: email,
        firstName: fullName.split(' ')[0] || fullName,
        lastName: fullName.split(' ').slice(1).join(' ') || '',
        companyCode,
        employeeId,
        siteUrl: siteUrl || window.location.origin,
      }
    });

    if (error) {
      console.error('Error sending invitation email:', error);
      throw new Error('Failed to send invitation email');
    }
  } catch (error) {
    console.error('Error sending invitation:', error);
    throw error;
  }
};
