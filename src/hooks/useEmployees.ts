
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface EmployeeFormData {
  // Basic Information
  fullName: string;
  email: string;
  phone: string;
  icNumber?: string;
  passportNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  race?: string;
  religion?: string;
  
  // Employment Details
  jobTitle: string;
  department: string;
  
  // Personal Status & MTD Information
  maritalStatus?: string;
  spouseWorking?: boolean;
  spouseDisabled?: boolean;
  hasChildrenUnder18: boolean;
  numberOfChildren: number;
  childrenInHigherEducation?: number;
  hasDisabledChildren: boolean;
  disabledChildrenCount?: number;
  disabledChildrenInHigherEducation?: number;
  
  // Statutory Information
  epfNumber: string;
  socsoNumber: string;
  incomeTaxNumber: string;
  taxNumber?: string; // Alias for incomeTaxNumber for database mapping
  zakatNumber?: string;
  isDisabled: boolean;
  
  // Banking Information
  bankName: string;
  bankAccountNumber: string;
  accountNumber?: string; // Alias for bankAccountNumber for database mapping
  
  // Address Information
  address?: string;
  city?: string;
  state?: string;
  postcode?: string;
  
  // Emergency Contact
  emergencyContactName?: string;
  emergencyContactRelation?: string;
  emergencyContactPhone?: string;
  
  // HR-only fields (not editable by employee)
  employeeId?: string;
  startDate?: string;
  endDate?: string;
  employmentType?: string;
  employmentStatus?: string;
  probationPeriod?: string;
  reportingManager?: string;
  workLocation?: string;
  basicSalary?: string;
  allowances?: string; // Legacy field for backward compatibility
  allowanceEntries?: Array<{
    allowance_type_id: string;
    amount: number;
    effective_date: string;
  }>; // New field for structured allowance entries
}

export const useEmployees = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const createEmployee = async (formData: EmployeeFormData) => {
    setIsLoading(true);
    
    try {
      console.log("Creating employee with data:", formData);
      
      // Check user authentication
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      console.log("Current user:", user);
      console.log("Auth error:", authError);
      
      if (!user) {
        throw new Error("User not authenticated");
      }
      
      // Check user roles and company access
      const { data: userRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);
      
      const { data: userCompanies, error: companiesError } = await supabase
        .from('company_users')
        .select('company_id, role')
        .eq('user_id', user.id)
        .eq('is_active', true);
      
      console.log("User roles:", userRoles);
      console.log("User companies:", userCompanies);
      console.log("Roles error:", rolesError);
      console.log("Companies error:", companiesError);
      
      if (!userCompanies || userCompanies.length === 0) {
        throw new Error("You are not associated with any company. Please contact your administrator.");
      }
      
      // Use the first company if user has access to multiple
      const currentCompany = userCompanies[0];
      
      // Validate required fields
      if (!formData.fullName || !formData.jobTitle || !formData.department || !formData.startDate) {
        throw new Error("Please fill in all required fields: Full Name, Job Title, Department, and Start Date");
      }
      
      const employeeData = {
        employee_id: formData.employeeId || null,
        full_name: formData.fullName,
        ic_number: formData.icNumber || null,
        passport_number: formData.passportNumber || null,
        date_of_birth: formData.dateOfBirth || null,
        gender: formData.gender || null,
        nationality: formData.nationality || 'Malaysian',
        marital_status: formData.maritalStatus || null,
        race: formData.race || null,
        religion: formData.religion || null,
        job_title: formData.jobTitle,
        department: formData.department,
        start_date: formData.startDate,
        end_date: formData.endDate || null,
        employment_type: formData.employmentType || 'Permanent',
        employment_status: formData.employmentStatus || 'active',
        probation_period: formData.probationPeriod ? parseInt(formData.probationPeriod) : 3,
        reporting_manager: formData.reportingManager || null,
        work_location: formData.workLocation || null,
        epf_number: formData.epfNumber || null,
        socso_number: formData.socsoNumber || null,
        eis_number: formData.socsoNumber || null, // EIS is the same as SOCSO
        tax_number: formData.taxNumber || formData.incomeTaxNumber || null,
        address: formData.address || null,
        city: formData.city || null,
        state: formData.state || null,
        postcode: formData.postcode || null,
        phone: formData.phone || null,
        email: formData.email || null,
        emergency_contact_name: formData.emergencyContactName || null,
        emergency_contact_relation: formData.emergencyContactRelation || null,
        emergency_contact_phone: formData.emergencyContactPhone || null,
        bank_name: formData.bankName || null,
        account_number: formData.accountNumber || formData.bankAccountNumber || null,
        basic_salary: formData.basicSalary ? parseFloat(formData.basicSalary) : null,
        allowances: formData.allowances ? parseFloat(formData.allowances) : null,
        created_by: user.id,
        company_id: currentCompany.company_id,
        // Enhanced MTD fields using database column names
        is_married: formData.isMarried || false,
        spouse_is_working: formData.spouseIsWorking || formData.spouseWorking || false,
        number_of_children: formData.numberOfChildren || 0,
        is_disabled: formData.isDisabled || false,
        spouse_is_disabled: formData.spouseIsDisabled || formData.spouseDisabled || false,
        // Initialize YTD fields
        epf_current_month: 0,
        epf_accumulated_ytd: 0,
        zakat_current_month: 0,
        zakat_accumulated_ytd: 0,
        mtd_accumulated_ytd: 0,
        remaining_months: 11,
        mtd_accumulated: 0
      };
      
      console.log("Employee data to insert:", employeeData);

      const { data, error } = await supabase
        .from('employees')
        .insert(employeeData)
        .select();

      if (error) {
        console.error("Supabase error details:", error);
        console.error("Error code:", error.code);
        console.error("Error message:", error.message);
        console.error("Error details:", error.details);
        console.error("Error hint:", error.hint);
        throw error;
      }

      console.log("Employee created successfully:", data);
      
      toast({
        title: "Employee Added Successfully",
        description: `${formData.fullName} has been added to the system.`,
      });

      return data;
    } catch (error: any) {
      console.error("Failed to create employee:", error);
      
      let errorMessage = "Failed to add employee. Please try again.";
      
      if (error.message?.includes("required")) {
        errorMessage = error.message;
      } else if (error.message?.includes("duplicate")) {
        errorMessage = "An employee with this ID already exists.";
      } else if (error.message?.includes("permission") || error.message?.includes("row-level security")) {
        errorMessage = "You don't have permission to add employees. Please contact your administrator.";
      } else if (error.message?.includes("not authenticated")) {
        errorMessage = "You need to be logged in to add employees.";
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    createEmployee,
    isLoading,
  };
};
