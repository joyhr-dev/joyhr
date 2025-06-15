
import { useState } from "react";
import { type EmployeeFormData } from "@/hooks/useEmployees";

const initialFormData: EmployeeFormData = {
  fullName: "",
  icNumber: "",
  passportNumber: "",
  dateOfBirth: "",
  gender: "",
  nationality: "Malaysian",
  maritalStatus: "",
  race: "",
  religion: "",
  employeeId: "",
  jobTitle: "",
  department: "",
  startDate: "",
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
  email: "",
  emergencyContactName: "",
  emergencyContactRelation: "",
  emergencyContactPhone: "",
  bankName: "",
  accountNumber: "",
  basicSalary: "",
  allowances: ""
};

export const useOnboardingForm = () => {
  const [formData, setFormData] = useState<EmployeeFormData>(initialFormData);

  const updateFormData = (updates: Partial<EmployeeFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const resetForm = () => {
    setFormData(initialFormData);
  };

  const handleEmailChange = (email: string) => {
    updateFormData({ email });
  };

  return {
    formData,
    updateFormData,
    resetForm,
    handleEmailChange
  };
};
