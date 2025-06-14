
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface EmployeeFormData {
  fullName: string;
  icNumber: string;
  passportNumber: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  maritalStatus: string;
  race: string;
  religion: string;
  employeeId: string;
  jobTitle: string;
  department: string;
  startDate: string;
  employmentType: string;
  probationPeriod: string;
  reportingManager: string;
  workLocation: string;
  epfNumber: string;
  socsoNumber: string;
  eisNumber: string;
  taxNumber: string;
  address: string;
  city: string;
  state: string;
  postcode: string;
  phone: string;
  email: string;
  emergencyContactName: string;
  emergencyContactRelation: string;
  emergencyContactPhone: string;
  bankName: string;
  accountNumber: string;
  basicSalary: string;
  allowances: string;
}

export const useEmployees = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const createEmployee = async (formData: EmployeeFormData) => {
    setIsLoading(true);
    
    try {
      console.log("Creating employee with data:", formData);
      
      const { data, error } = await supabase
        .from('employees')
        .insert({
          employee_id: formData.employeeId,
          full_name: formData.fullName,
          ic_number: formData.icNumber,
          passport_number: formData.passportNumber,
          date_of_birth: formData.dateOfBirth || null,
          gender: formData.gender,
          nationality: formData.nationality,
          marital_status: formData.maritalStatus,
          race: formData.race,
          religion: formData.religion,
          job_title: formData.jobTitle,
          department: formData.department,
          start_date: formData.startDate,
          employment_type: formData.employmentType,
          probation_period: parseInt(formData.probationPeriod) || 3,
          reporting_manager: formData.reportingManager,
          work_location: formData.workLocation,
          epf_number: formData.epfNumber,
          socso_number: formData.socsoNumber,
          eis_number: formData.eisNumber,
          tax_number: formData.taxNumber,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          postcode: formData.postcode,
          phone: formData.phone,
          email: formData.email,
          emergency_contact_name: formData.emergencyContactName,
          emergency_contact_relation: formData.emergencyContactRelation,
          emergency_contact_phone: formData.emergencyContactPhone,
          bank_name: formData.bankName,
          account_number: formData.accountNumber,
          basic_salary: parseFloat(formData.basicSalary) || null,
          allowances: parseFloat(formData.allowances) || null,
        })
        .select();

      if (error) {
        console.error("Error creating employee:", error);
        throw error;
      }

      console.log("Employee created successfully:", data);
      
      toast({
        title: "Employee Added Successfully",
        description: `${formData.fullName} has been added to the system.`,
      });

      return data;
    } catch (error) {
      console.error("Failed to create employee:", error);
      toast({
        title: "Error",
        description: "Failed to add employee. Please try again.",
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
