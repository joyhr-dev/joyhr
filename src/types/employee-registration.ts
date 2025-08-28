
export interface RegistrationFormData {
  // Basic Information (Step 1)
  email: string;
  fullName: string;
  phone: string;
  
  // Identity & Nationality (Step 1)
  isMalaysianResident: boolean;
  icNumber: string;
  passportNumber: string;
  passportExpiryDate: string;
  nationality: string;
  dateOfBirth: string;
  gender: string;
  race: string;
  religion: string;
  isDisabled: boolean;
  
  // Employment Details (Step 2) - Basic info only, no salary/allowance
  jobTitle: string;
  department: string;
  offerLetterFile?: File;
  
  // Personal Status (Step 3) - MTD-related information
  maritalStatus: string;
  spouseWorking: boolean;
  spouseDisabled: boolean;
  hasChildrenUnder18: boolean;
  numberOfChildren: number;
  childrenInHigherEducation?: number;
  hasDisabledChildren: boolean;
  disabledChildrenCount?: number;
  disabledChildrenInHigherEducation?: number;
  
  // Government Numbers (Step 4) - Basic numbers only, no EPF category
  epfNumber: string;
  socsoNumber: string;
  incomeTaxNumber: string;
  zakatNumber?: string;
  
  // Banking Information (Step 5)
  bankName: string;
  bankAccountNumber: string;
  
  // Address Information (Step 6)
  address: string;
  city: string;
  state: string;
  postcode: string;
  
  // Emergency Contact (Step 7)
  emergencyContactName: string;
  emergencyContactRelation: string;
  emergencyContactPhone: string;
}
