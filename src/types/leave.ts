// Leave management types for Malaysian employees

export interface LeaveType {
  id: string;
  name: string;
  description: string;
  defaultDays: number;
  isActive: boolean;
  isStatutory: boolean; // Malaysian statutory leave types
  category: 'annual' | 'sick' | 'personal' | 'maternity' | 'paternity' | 'compassionate' | 'study' | 'other';
  color: string;
  requiresApproval: boolean;
  autoApproveDays?: number; // Auto-approve if under X days
  noticePeriod: number; // Days notice required
  maxConsecutiveDays?: number;
  canCarryOver: boolean;
  maxCarryOverDays?: number;
  
  // Enhanced fields for complex management
  effectiveFrom: string; // When this leave type becomes active
  effectiveTo?: string; // When this leave type expires (optional)
  allowManualOverride: boolean; // Can HR override statutory limits
  overrideReason?: string; // Why override was applied
  
  // Service-based progression
  serviceProgression: ServiceProgressionRule[];
  baseEntitlement: number; // Starting entitlement for new employees
  maxEntitlement: number; // Maximum possible entitlement
  
  // Leave entitlement calculation method
  yearlyResetType: 'full_reset' | 'service_based';
  resetDate?: string; // Date when yearly entitlement calculation happens (e.g., "01-01" for January 1st)
  isActiveDuringProbation: boolean; // Whether this leave type is available during employee probation period
  
  companyId: string;
  created_at: string;
  updated_at: string;
}

export interface LeavePolicy {
  id: string;
  companyId: string;
  annualLeaveDays: number;
  sickLeaveDays: number;
  personalLeaveDays: number;
  maternityLeaveDays: number;
  paternityLeaveDays: number;
  compassionateLeaveDays: number;
  studyLeaveDays: number;
  carryOverDays: number;
  noticePeriod: number;
  maxConsecutiveDays: number;
  blackoutDates: string[]; // Array of date ranges
  autoApproveThreshold: number;
  requiresManagerApproval: boolean;
  requiresHRApproval: boolean;
  created_at: string;
  updated_at: string;
}

export interface LeaveRequest {
  id: string;
  userId: string;
  employeeName: string;
  leaveTypeId: string;
  leaveTypeName: string;
  startDate: string;
  endDate: string;
  daysRequested: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  attachments?: string[];
  companyId: string;
  created_at: string;
  updated_at: string;
}

export interface LeaveBalance {
  id: string;
  userId: string;
  leaveTypeId: string;
  leaveTypeName: string;
  totalDays: number;
  usedDays: number;
  remainingDays: number;
  carriedOverDays: number;
  year: number;
  companyId: string;
  created_at: string;
  updated_at: string;
}

export interface ApprovalWorkflow {
  id: string;
  companyId: string;
  name: string;
  description: string;
  steps: ApprovalStep[];
  isActive: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApprovalStep {
  id: string;
  order: number;
  approverType: 'manager' | 'hr' | 'specific_user' | 'role_based';
  approverId?: string;
  role?: string;
  isRequired: boolean;
  autoApproveIf?: string; // Condition for auto-approval
}

// Enhanced leave management interfaces
export interface ServiceProgressionRule {
  id: string;
  yearsOfService: number; // Years required for this level
  entitlementDays: number; // Days granted at this service level
  additionalBenefits?: string[]; // Extra benefits (carry over, etc.)
  notes?: string; // HR notes for this level
  isActive: boolean;
  created_at: string;
  updated_at: string;
}



export interface EmployeeLeaveEntitlement {
  id: string;
  employeeId: string;
  leaveTypeId: string;
  companyId: string;
  year: number;
  
  // Calculated entitlements
  baseEntitlement: number; // Standard entitlement for this type
  serviceBonus: number; // Additional days based on years of service
  manualAdjustment: number; // HR manual override/adjustment
  totalEntitlement: number; // Final calculated entitlement
  
  // Yearly reset information
  lastResetDate: string; // When the last yearly reset happened
  nextResetDate: string; // When the next yearly reset will happen
  daysSinceLastReset: number; // Days since last reset for pro-rata calculation
  
  // Service information
  yearsOfService: number; // Employee's years of service
  serviceLevel: string; // Current service level (e.g., "0-2 years", "3-5 years")
  
  // Override information
  isManuallyOverridden: boolean;
  overrideReason?: string;
  overrideBy?: string;
  overrideDate?: string;
  
  created_at: string;
  updated_at: string;
}

// Individual Employee Leave Management
export interface EmployeeLeaveAdjustment {
  id: string;
  employeeId: string;
  leaveTypeId: string;
  companyId: string;
  year: number;
  
  // Adjustment details
  adjustmentType: 'credit' | 'deduct';
  adjustmentDays: number;
  reason: string;
  adjustedBy: string; // HR user who made the adjustment
  adjustedAt: string;
  
  // Reference information
  referenceDocument?: string; // Document number or reference
  notes?: string; // Additional notes
  
  created_at: string;
  updated_at: string;
}

// Employee Leave Summary for Administration
export interface EmployeeLeaveSummary {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeEmail: string;
  companyId: string;
  year: number;
  
  // Leave type summaries
  leaveTypeSummaries: {
    leaveTypeId: string;
    leaveTypeName: string;
    leaveTypeColor: string;
    
    // Entitlement breakdown
    baseEntitlement: number;
    serviceBonus: number;
    manualAdjustments: number;
    totalEntitlement: number;
    
    // Usage
    usedDays: number;
    remainingDays: number;
    carriedOverDays: number;
    
    // Yearly reset info
    lastResetDate: string;
    nextResetDate: string;
    isEligibleForReset: boolean;
  }[];
  
  // Overall summary
  totalEntitlement: number;
  totalUsed: number;
  totalRemaining: number;
  
  created_at: string;
  updated_at: string;
}

// Malaysian statutory leave requirements
export interface MalaysianLeaveRequirements {
  annualLeave: {
    minimum: number;
    recommended: number;
    notes: string;
  };
  sickLeave: {
    minimum: number;
    medicalCertificateRequired: boolean;
    notes: string;
  };
  maternityLeave: {
    minimum: number;
    paidBy: 'employer' | 'socso' | 'both';
    notes: string;
  };
  paternityLeave: {
    minimum: number;
    paidBy: 'employer' | 'unpaid';
    notes: string;
  };
  publicHolidays: {
    minimum: number;
    notes: string;
  };
  compassionateLeave: {
    minimum: number;
    notes: string;
  };
}

// Default Malaysian leave configuration
export const DEFAULT_MALAYSIAN_LEAVE_TYPES: Omit<LeaveType, 'id' | 'companyId' | 'created_at' | 'updated_at'>[] = [
  {
    name: "Annual Leave",
    description: "Yearly vacation allowance as per Employment Act 1955",
    defaultDays: 21,
    isActive: true,
    isStatutory: true,
    category: 'annual',
    color: "#3b82f6",
    requiresApproval: true,
    autoApproveDays: 3,
    noticePeriod: 7,
    maxConsecutiveDays: 15,
    canCarryOver: true,
    maxCarryOverDays: 5,
    
    // Enhanced fields
    effectiveFrom: new Date().toISOString().split('T')[0], // Today
    allowManualOverride: true,
    baseEntitlement: 14, // Starting entitlement
    maxEntitlement: 30, // Maximum possible
    serviceProgression: [
      { id: '1', yearsOfService: 0, entitlementDays: 14, additionalBenefits: [], notes: 'New employee entitlement', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: '2', yearsOfService: 2, entitlementDays: 16, additionalBenefits: [], notes: 'After 2 years of service', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: '3', yearsOfService: 5, entitlementDays: 18, additionalBenefits: [], notes: 'After 5 years of service', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: '4', yearsOfService: 10, entitlementDays: 21, additionalBenefits: [], notes: 'After 10 years of service', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    ],
    yearlyResetType: 'full_reset',
    resetDate: '01-01',
    isActiveDuringProbation: false
  },
  {
    name: "Sick Leave",
    description: "Medical leave with medical certificate",
    defaultDays: 14,
    isActive: true,
    isStatutory: true,
    category: 'sick',
    color: "#ef4444",
    requiresApproval: false,
    noticePeriod: 0,
    maxConsecutiveDays: 30,
    canCarryOver: false,
    
    // Enhanced fields
    effectiveFrom: new Date().toISOString().split('T')[0],
    allowManualOverride: true,
    baseEntitlement: 14,
    maxEntitlement: 20,
    serviceProgression: [
      { id: '1', yearsOfService: 0, entitlementDays: 14, additionalBenefits: [], notes: 'Standard sick leave entitlement', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: '2', yearsOfService: 5, entitlementDays: 16, additionalBenefits: [], notes: 'After 5 years of service', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: '3', yearsOfService: 10, entitlementDays: 18, additionalBenefits: [], notes: 'After 10 years of service', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    ],
    yearlyResetType: 'full_reset',
    resetDate: '01-01',
    isActiveDuringProbation: true
  },
  {
    name: "Personal Leave",
    description: "Personal time off for urgent matters",
    defaultDays: 5,
    isActive: true,
    isStatutory: false,
    category: 'personal',
    color: "#f59e0b",
    requiresApproval: true,
    autoApproveDays: 1,
    noticePeriod: 3,
    maxConsecutiveDays: 3,
    canCarryOver: false,
    
    // Enhanced fields
    effectiveFrom: new Date().toISOString().split('T')[0],
    allowManualOverride: true,
    baseEntitlement: 5,
    maxEntitlement: 10,
    serviceProgression: [
      { id: '1', yearsOfService: 0, entitlementDays: 5, additionalBenefits: [], notes: 'Standard personal leave', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    ],
    yearlyResetType: 'full_reset',
    resetDate: '01-01',
    isActiveDuringProbation: false
  },
  {
    name: "Maternity Leave",
    description: "Maternity leave as per Employment Act 1955",
    defaultDays: 90,
    isActive: true,
    isStatutory: true,
    category: 'maternity',
    color: "#8b5cf6",
    requiresApproval: true,
    noticePeriod: 30,
    maxConsecutiveDays: 90,
    canCarryOver: false,
    
    // Enhanced fields
    effectiveFrom: new Date().toISOString().split('T')[0],
    allowManualOverride: true,
    baseEntitlement: 60,
    maxEntitlement: 120,
    serviceProgression: [
      { id: '1', yearsOfService: 0, entitlementDays: 60, additionalBenefits: [], notes: 'Minimum statutory requirement', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: '2', yearsOfService: 2, entitlementDays: 90, additionalBenefits: [], notes: 'After 2 years of service', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    ],
    yearlyResetType: 'full_reset',
    resetDate: '01-01',
    isActiveDuringProbation: true
  },
  {
    name: "Paternity Leave",
    description: "Paternity leave for new fathers",
    defaultDays: 7,
    isActive: true,
    isStatutory: false,
    category: 'paternity',
    color: "#06b6d4",
    requiresApproval: true,
    noticePeriod: 14,
    maxConsecutiveDays: 7,
    canCarryOver: false,
    
    // Enhanced fields
    effectiveFrom: new Date().toISOString().split('T')[0],
    allowManualOverride: true,
    baseEntitlement: 3,
    maxEntitlement: 10,
    serviceProgression: [
      { id: '1', yearsOfService: 0, entitlementDays: 3, additionalBenefits: [], notes: 'Standard paternity leave', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: '2', yearsOfService: 5, entitlementDays: 7, additionalBenefits: [], notes: 'After 5 years of service', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    ],
    yearlyResetType: 'full_reset',
    resetDate: '01-01',
    isActiveDuringProbation: false
  },
  {
    name: "Compassionate Leave",
    description: "Bereavement leave for family members",
    defaultDays: 3,
    isActive: true,
    isStatutory: false,
    category: 'compassionate',
    color: "#6b7280",
    requiresApproval: true,
    noticePeriod: 1,
    maxConsecutiveDays: 3,
    canCarryOver: false,
    
    // Enhanced fields
    effectiveFrom: new Date().toISOString().split('T')[0],
    allowManualOverride: true,
    baseEntitlement: 3,
    maxEntitlement: 5,
    serviceProgression: [
      { id: '1', yearsOfService: 0, entitlementDays: 3, additionalBenefits: [], notes: 'Standard compassionate leave', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    ],
    yearlyResetType: 'full_reset',
    resetDate: '01-01',
    isActiveDuringProbation: true
  },
  {
    name: "Study Leave",
    description: "Leave for educational purposes",
    defaultDays: 10,
    isActive: true,
    isStatutory: false,
    category: 'study',
    color: "#10b981",
    requiresApproval: true,
    noticePeriod: 30,
    maxConsecutiveDays: 10,
    canCarryOver: false,
    
    // Enhanced fields
    effectiveFrom: new Date().toISOString().split('T')[0],
    allowManualOverride: true,
    baseEntitlement: 5,
    maxEntitlement: 15,
    serviceProgression: [
      { id: '1', yearsOfService: 0, entitlementDays: 5, additionalBenefits: [], notes: 'Standard study leave', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: '2', yearsOfService: 3, entitlementDays: 10, additionalBenefits: [], notes: 'After 3 years of service', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    ],
    yearlyResetType: 'full_reset',
    resetDate: '01-01',
    isActiveDuringProbation: false
  }
];

export const DEFAULT_MALAYSIAN_LEAVE_POLICY: Omit<LeavePolicy, 'id' | 'companyId' | 'created_at' | 'updated_at'> = {
  annualLeaveDays: 21,
  sickLeaveDays: 14,
  personalLeaveDays: 5,
  maternityLeaveDays: 90,
  paternityLeaveDays: 7,
  compassionateLeaveDays: 3,
  studyLeaveDays: 10,
  carryOverDays: 5,
  noticePeriod: 7,
  maxConsecutiveDays: 15,
  blackoutDates: ["Dec 24-31", "Jan 1-2"],
  autoApproveThreshold: 3,
  requiresManagerApproval: true,
  requiresHRApproval: false
};

export const MALAYSIAN_LEAVE_REQUIREMENTS: MalaysianLeaveRequirements = {
  annualLeave: {
    minimum: 8,
    recommended: 21,
    notes: "Minimum 8 days per year as per Employment Act 1955, recommended 21 days"
  },
  sickLeave: {
    minimum: 14,
    medicalCertificateRequired: true,
    notes: "Minimum 14 days per year, medical certificate required after 2 days"
  },
  maternityLeave: {
    minimum: 60,
    paidBy: 'employer',
    notes: "Minimum 60 days, can be extended to 90 days. First 60 days paid by employer"
  },
  paternityLeave: {
    minimum: 3,
    paidBy: 'unpaid',
    notes: "No statutory requirement, typically 3-7 days unpaid"
  },
  publicHolidays: {
    minimum: 11,
    notes: "Minimum 11 public holidays per year as per Employment Act 1955"
  },
  compassionateLeave: {
    minimum: 0,
    notes: "No statutory requirement, typically 3-5 days for immediate family"
  }
};

