// Malaysian Tax Calculation Types - LHDN 2025 Compliant
// Based on LHDN Computerized Calculation Specification 2025 and Budget 2025 amendments

export interface EmployeeTaxData {
  // Employee Basic Information
  employeeId: string;
  fullName: string;
  icNumber?: string;
  taxNumber?: string;
  residencyStatus: 'resident' | 'non-resident';
  
  // Monthly Remuneration Components
  basicSalary: number;
  allowances: {
    entertainment?: number;
    transport?: number;
    medical?: number;
    housing?: number;
    meal?: number;
    overtime?: number;
    commission?: number;
    bonus?: number;
    other?: number;
  };
  
  // Statutory Deductions
  epfContribution?: number;
  socsoContribution?: number;
  eisContribution?: number;
  
  // Tax Reliefs (Annual amounts - will be prorated monthly)
  reliefs: {
    // Personal Relief - Section 46 Income Tax Act 1967
    personal?: number; // Default RM12,000 for 2025
    
    // Spouse Relief - Section 47 
    spouse?: number; // RM4,000 for non-working spouse
    
    // Child Relief - Section 48
    childRelief?: number; // RM2,000 per child (max 5 children)
    childcare?: number; // Max RM3,000 for childcare fees
    
    // Education Relief - Section 49 (Enhanced Budget 2025)
    education?: number; // Max RM8,000 (increased from RM7,000)
    
    // Medical Relief - Section 50 (Expanded Budget 2025)
    medical?: number; // Max RM10,000 (increased coverage)
    parentsMedical?: number; // Max RM8,000 for parents' medical
    
    // Insurance Relief - Section 60 (Updated Budget 2025)
    lifeInsurance?: number; // Max RM7,000 (increased from RM6,000)
    
    // Lifestyle Relief - Section 60B (Enhanced Budget 2025)
    lifestyle?: number; // Max RM3,000 (books, computers, sports equipment, gym)
    
    // Sports Relief - New/Enhanced Budget 2025
    sports?: number; // Max RM1,000 for sports activities and equipment
    
    // Parental Relief - Enhanced Budget 2025
    parental?: number; // Max RM2,000 for parents above 60
    
    // Disability Relief - Section 51 (Updated Budget 2025)
    disability?: number; // Max RM8,000 (increased from RM6,000)
    
    // SSPN Relief - Section 60L (Updated Budget 2025)
    sspn?: number; // Max RM10,000 (increased from RM8,000)
    
    // PRS Relief - Section 60M (Updated Budget 2025)
    prs?: number; // Max RM4,000 (increased from RM3,000)
    
    // EV Charging Relief - New Budget 2025
    evCharging?: number; // Max RM2,500 for EV charging facilities
    
    // First Home Loan Interest - Updated Budget 2025
    firstHomeLoan?: number; // Max RM12,000 (increased from RM10,000)
    
    // Other deductible reliefs
    other?: number;
  };
  
  // Previous Employment Data (if applicable)
  previousEmployment?: {
    grossIncome: number;
    taxDeducted: number;
    monthsWorked: number;
  };
}

export interface TaxCalculationResult {
  // Input Summary
  employeeInfo: {
    employeeId: string;
    fullName: string;
    residencyStatus: string;
    calculationDate: string;
  };
  
  // Monthly Remuneration Breakdown
  monthlyRemuneration: {
    basicSalary: number;
    totalAllowances: number;
    grossRemuneration: number;
    exemptAllowances: number; // Non-taxable portion
    taxableRemuneration: number;
  };
  
  // Annual Calculation (for resident employees)
  annualCalculation?: {
    projectedAnnualIncome: number;
    totalReliefs: number;
    chargeableIncome: number;
    annualTax: number;
    monthlyTax: number;
  };
  
  // Relief Breakdown (itemized)
  reliefBreakdown: {
    [key: string]: {
      claimed: number;
      maximum: number;
      description: string;
    };
  };
  
  // Final MTD/PCB Calculation
  mtdCalculation: {
    method: string; // 'resident' or 'non-resident'
    taxableIncome: number;
    mtdAmount: number;
    effectiveRate: number;
  };
  
  // Compliance Notes
  complianceNotes: string[];
}

export interface TaxBracket {
  min: number;
  max: number;
  rate: number;
  description: string;
}

export interface TaxReliefLimits {
  [key: string]: {
    limit: number;
    description: string;
    section: string; // Reference to Income Tax Act section
  };
}
