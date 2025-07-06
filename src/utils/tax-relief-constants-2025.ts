
// Malaysian Tax Relief Constants 2025
// Based on Budget 2025 amendments and LHDN specifications

import { TaxBracket, TaxReliefLimits } from "@/types/payroll-tax";

// Individual Income Tax Rates 2025 - Section 3, First Schedule
export const TAX_BRACKETS_2025: TaxBracket[] = [
  { min: 0, max: 5000, rate: 0, description: "First RM5,000" },
  { min: 5001, max: 20000, rate: 1, description: "Next RM15,000" },
  { min: 20001, max: 35000, rate: 3, description: "Next RM15,000" },
  { min: 35001, max: 50000, rate: 8, description: "Next RM15,000" },
  { min: 50001, max: 70000, rate: 13, description: "Next RM20,000" },
  { min: 70001, max: 100000, rate: 21, description: "Next RM30,000" },
  { min: 100001, max: 250000, rate: 24, description: "Next RM150,000" },
  { min: 250001, max: 400000, rate: 24.5, description: "Next RM150,000" },
  { min: 400001, max: 600000, rate: 25, description: "Next RM200,000" },
  { min: 600001, max: 1000000, rate: 26, description: "Next RM400,000" },
  { min: 1000001, max: 2000000, rate: 28, description: "Next RM1,000,000" },
  { min: 2000001, max: Infinity, rate: 30, description: "Exceeding RM2,000,000" }
];

// Tax Relief Limits 2025 - Updated with Budget 2025 amendments
export const TAX_RELIEF_LIMITS_2025: TaxReliefLimits = {
  personal: {
    limit: 12000,
    description: "Personal relief for resident individual",
    section: "Section 46 ITA 1967"
  },
  spouse: {
    limit: 4000,
    description: "Relief for non-working spouse",
    section: "Section 47 ITA 1967"
  },
  child: {
    limit: 2000, // Per child, max 5 children
    description: "Child relief (max 5 children)",
    section: "Section 48 ITA 1967"
  },
  childcare: {
    limit: 3000,
    description: "Childcare fees and kindergarten fees",
    section: "Section 48 ITA 1967"
  },
  education: {
    limit: 8000, // Increased from RM7,000 in Budget 2025
    description: "Education fees (increased Budget 2025)",
    section: "Section 49 ITA 1967"
  },
  medical: {
    limit: 10000, // Increased coverage in Budget 2025
    description: "Medical expenses (expanded coverage Budget 2025)",
    section: "Section 50 ITA 1967"
  },
  parentsMedical: {
    limit: 8000,
    description: "Parents' medical expenses",
    section: "Section 50 ITA 1967"
  },
  lifeInsurance: {
    limit: 7000, // Increased from RM6,000 in Budget 2025
    description: "Life insurance and EPF (increased Budget 2025)",
    section: "Section 60 ITA 1967"
  },
  lifestyle: {
    limit: 3000, // Enhanced in Budget 2025
    description: "Lifestyle relief - books, computers, sports equipment, gym (enhanced Budget 2025)",
    section: "Section 60B ITA 1967"
  },
  sports: {
    limit: 1000, // New/Enhanced in Budget 2025
    description: "Sports activities and equipment (Budget 2025)",
    section: "Section 60B ITA 1967"
  },
  parental: {
    limit: 2000, // Enhanced in Budget 2025
    description: "Parents above 60 years old (enhanced Budget 2025)",
    section: "Section 51 ITA 1967"
  },
  disability: {
    limit: 8000, // Increased from RM6,000 in Budget 2025
    description: "Disabled individual, spouse, child or parents (increased Budget 2025)",
    section: "Section 51 ITA 1967"
  },
  sspn: {
    limit: 10000, // Increased from RM8,000 in Budget 2025
    description: "SSPN contributions (increased Budget 2025)",
    section: "Section 60L ITA 1967"
  },
  prs: {
    limit: 4000, // Increased from RM3,000 in Budget 2025
    description: "Private Retirement Scheme (increased Budget 2025)",
    section: "Section 60M ITA 1967"
  },
  evCharging: {
    limit: 2500, // New in Budget 2025
    description: "EV charging facilities (new Budget 2025)",
    section: "Section 60 ITA 1967"
  },
  firstHomeLoan: {
    limit: 12000, // Increased from RM10,000 in Budget 2025
    description: "Interest on first home loan (increased Budget 2025)",
    section: "Section 60C ITA 1967"
  }
};

// Non-Resident Tax Rate - Section 3, First Schedule
export const NON_RESIDENT_TAX_RATE = 0.30; // 30%

// Exempt Allowances for Non-Residents
export const EXEMPT_ALLOWANCES = {
  medical: true,
  transport: false, // Generally taxable for non-residents
  entertainment: false,
  housing: false, // May be exempt in certain cases - requires detailed analysis
  meal: true // If provided as benefit-in-kind
};

// EPF, SOCSO, EIS Rates 2025
export const STATUTORY_RATES_2025 = {
  epf: {
    employee: 0.11, // 11%
    employer: 0.12, // 12% (0.13% for first 2 years for new employees)
    ceiling: 5000 // Monthly salary ceiling
  },
  socso: {
    // Category 1: Monthly wages ≤ RM4,000
    category1: {
      ceiling: 4000,
      employee: [
        { min: 0, max: 30, contribution: 0.10 },
        { min: 30.01, max: 50, contribution: 0.15 },
        // ... (detailed SOCSO table would continue here)
      ]
    }
  },
  eis: {
    rate: 0.002, // 0.2% each for employee and employer
    ceiling: 4000 // Monthly salary ceiling
  }
};
