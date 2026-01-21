
import { useState } from "react";
import { type EmployeeFormData } from "@/hooks/useEmployees";

const initialFormData: EmployeeFormData = {
  // Basic Information
  fullName: "",
  email: "",
  phone: "",
  icNumber: "",
  passportNumber: "",
  dateOfBirth: "",
  gender: "",
  nationality: "Malaysian",
  race: "",
  religion: "",
  
  // Employment Details
  jobTitle: "",
  department: "",
  
  // Personal Status & MTD Information
  maritalStatus: "",
  spouseWorking: false,
  spouseDisabled: false,
  hasChildrenUnder18: false,
  numberOfChildren: 0,
  childrenInHigherEducation: 0,
  hasDisabledChildren: false,
  disabledChildrenCount: 0,
  disabledChildrenInHigherEducation: 0,
  
  // Statutory Information
  epfNumber: "",
  socsoNumber: "",
  incomeTaxNumber: "",
  taxNumber: "",
  zakatNumber: "",
  isDisabled: false,
  
  // Banking Information
  bankName: "",
  bankAccountNumber: "",
  accountNumber: "",
  
  // Address Information
  address: "",
  city: "",
  state: "",
  postcode: "",
  
  // Emergency Contact
  emergencyContactName: "",
  emergencyContactRelation: "",
  emergencyContactPhone: "",
  
  // HR-only fields (not editable by employee)
  employeeId: "",
  startDate: "",
  endDate: "",
  employmentType: "Permanent",
  employmentStatus: "active",
  probationPeriod: "3",
  reportingManager: "",
  workLocation: "",
  basicSalary: "",
  allowances: "", // Legacy field
  allowanceEntries: [] // New structured allowance entries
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
