import React, { createContext, useContext, useState, ReactNode } from 'react';

interface PolicyLeaveType {
  leaveTypeId: string;
  leaveTypeName: string;
  leaveTypeColor: string;
  entitlementDays: number;
  requiresApproval: boolean;
  noticePeriod: number;
  maxConsecutiveDays?: number;
  canCarryOver: boolean;
  maxCarryOverDays?: number;
  isActiveDuringProbation: boolean;
}

interface CustomPolicy {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  startDate?: Date;
  endDate?: Date;
  createdAt: string;
  updatedAt: string;
  leaveTypes: PolicyLeaveType[];
  generalSettings: {
    carryOverDays: number;
    noticePeriod: number;
    maxConsecutiveDays: number;
    blackoutDates: string[];
    autoApproveThreshold: number;
    requiresManagerApproval: boolean;
    requiresHRApproval: boolean;
  };
}

interface LeavePolicyContextType {
  policies: CustomPolicy[];
  addPolicy: (policy: CustomPolicy) => void;
  updatePolicy: (policy: CustomPolicy) => void;
  deletePolicy: (policyId: string) => void;
  togglePolicyStatus: (policyId: string) => void;
}

const LeavePolicyContext = createContext<LeavePolicyContextType | undefined>(undefined);

interface LeavePolicyProviderProps {
  children: ReactNode;
}

export const LeavePolicyProvider = ({ children }: LeavePolicyProviderProps) => {
  const [policies, setPolicies] = useState<CustomPolicy[]>([]);

  const addPolicy = (policy: CustomPolicy) => {
    setPolicies(prev => [...prev, policy]);
  };

  const updatePolicy = (policy: CustomPolicy) => {
    setPolicies(prev => prev.map(p => p.id === policy.id ? policy : p));
  };

  const deletePolicy = (policyId: string) => {
    setPolicies(prev => prev.filter(p => p.id !== policyId));
  };

  const togglePolicyStatus = (policyId: string) => {
    setPolicies(prev => prev.map(p => 
      p.id === policyId ? { ...p, isActive: !p.isActive } : p
    ));
  };

  return (
    <LeavePolicyContext.Provider value={{
      policies,
      addPolicy,
      updatePolicy,
      deletePolicy,
      togglePolicyStatus
    }}>
      {children}
    </LeavePolicyContext.Provider>
  );
};

export const useLeavePolicy = () => {
  const context = useContext(LeavePolicyContext);
  if (context === undefined) {
    throw new Error('useLeavePolicy must be used within a LeavePolicyProvider');
  }
  return context;
};









