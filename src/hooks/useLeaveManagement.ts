import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useCompanyData } from '@/hooks/useCompanyData';
import { useToast } from '@/hooks/use-toast';
import { leaveService } from '@/services/leave-service';
import { 
  LeaveType, 
  LeavePolicy, 
  LeaveRequest, 
  LeaveBalance,
  DEFAULT_MALAYSIAN_LEAVE_TYPES,
  DEFAULT_MALAYSIAN_LEAVE_POLICY
} from '@/types/leave';

export const useLeaveManagement = () => {
  const { profile } = useAuth();
  const { currentCompany } = useCompanyData();
  const { toast } = useToast();
  
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [leavePolicy, setLeavePolicy] = useState<LeavePolicy | null>(null);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const companyId = currentCompany?.id;

  // Fetch leave types
  const fetchLeaveTypes = useCallback(async () => {
    if (!companyId) return;
    
    try {
      const types = await leaveService.getLeaveTypes(companyId);
      setLeaveTypes(types);
    } catch (error) {
      // Silent error handling
    }
  }, [companyId]);

  // Fetch leave policy
  const fetchLeavePolicy = useCallback(async () => {
    if (!companyId) return;
    
    try {
      const policy = await leaveService.getLeavePolicy(companyId);
      setLeavePolicy(policy);
    } catch (error) {
      // Silent error handling
    }
  }, [companyId]);

  // Fetch leave requests
  const fetchLeaveRequests = useCallback(async (filters?: {
    status?: string;
    userId?: string;
    leaveTypeId?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    if (!companyId) return;
    
    try {
      const requests = await leaveService.getLeaveRequests(companyId, filters);
      setLeaveRequests(requests);
    } catch (error) {
      // Silent error handling
    }
  }, [companyId]);

  // Fetch leave balances
  const fetchLeaveBalances = useCallback(async (userId?: string, year?: number) => {
    if (!companyId) return;
    
    try {
      const targetUserId = userId || profile?.id;
      if (!targetUserId) return;
      
      const balances = await leaveService.getLeaveBalance(targetUserId, companyId, year);
      setLeaveBalances(balances);
    } catch (error) {
      // Silent error handling
    }
  }, [companyId, profile?.id]);

  // Create new leave type
  const createLeaveType = useCallback(async (leaveTypeData: Omit<LeaveType, 'id' | 'created_at' | 'updated_at'>) => {
    if (!companyId) return null;
    
    try {
      const newLeaveType = await leaveService.createLeaveType({
        ...leaveTypeData,
        companyId: companyId
      });
      
      if (newLeaveType) {
        setLeaveTypes(prev => [...prev, newLeaveType]);
        toast({
          title: "Success",
          description: "Leave type created successfully",
        });
      }
      
      return newLeaveType;
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create leave type",
        variant: "destructive"
      });
      return null;
    }
  }, [companyId, toast]);

  // Update leave type
  const updateLeaveType = useCallback(async (id: string, updates: Partial<LeaveType>) => {
    try {
      const updatedLeaveType = await leaveService.updateLeaveType(id, updates);
      
      if (updatedLeaveType) {
        setLeaveTypes(prev => prev.map(lt => 
          lt.id === id ? updatedLeaveType : lt
        ));
        toast({
          title: "Success",
          description: "Leave type updated successfully",
        });
      }
      
      return updatedLeaveType;
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update leave type",
        variant: "destructive"
      });
      return null;
    }
  }, [toast]);

  // Delete leave type
  const deleteLeaveType = useCallback(async (id: string) => {
    try {
      const success = await leaveService.deleteLeaveType(id);
      
      if (success) {
        setLeaveTypes(prev => prev.filter(lt => lt.id !== id));
        toast({
          title: "Success",
          description: "Leave type deleted successfully",
        });
      }
      
      return success;
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete leave type",
        variant: "destructive"
      });
      return false;
    }
  }, [toast]);

  // Update leave policy
  const updateLeavePolicy = useCallback(async (updates: Partial<LeavePolicy>) => {
    if (!leavePolicy?.id) return null;
    
    try {
      const updatedPolicy = await leaveService.updateLeavePolicy(leavePolicy.id, updates);
      
      if (updatedPolicy) {
        setLeavePolicy(updatedPolicy);
        toast({
          title: "Success",
          description: "Leave policy updated successfully",
        });
      }
      
      return updatedPolicy;
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update leave policy",
        variant: "destructive"
      });
      return null;
    }
  }, [leavePolicy?.id, toast]);

  // Create leave request
  const createLeaveRequest = useCallback(async (requestData: Omit<LeaveRequest, 'id' | 'created_at' | 'updated_at'>) => {
    if (!companyId) return null;
    
    try {
      const newRequest = await leaveService.createLeaveRequest({
        ...requestData,
        companyId: companyId
      });
      
      if (newRequest) {
        setLeaveRequests(prev => [newRequest, ...prev]);
        toast({
          title: "Success",
          description: "Leave request submitted successfully",
        });
      }
      
      return newRequest;
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit leave request",
        variant: "destructive"
      });
      return null;
    }
  }, [companyId, toast]);

  // Approve leave request
  const approveLeaveRequest = useCallback(async (id: string) => {
    if (!profile?.id) return false;
    
    try {
      const success = await leaveService.approveLeaveRequest(id, profile.id);
      
      if (success) {
        setLeaveRequests(prev => prev.map(req => 
          req.id === id 
            ? { ...req, status: 'approved', approved_by: profile.id, approved_at: new Date().toISOString() }
            : req
        ));
        toast({
          title: "Success",
          description: "Leave request approved successfully",
        });
      }
      
      return success;
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to approve leave request",
        variant: "destructive"
      });
      return false;
    }
  }, [profile?.id, toast]);

  // Reject leave request
  const rejectLeaveRequest = useCallback(async (id: string, reason: string) => {
    if (!profile?.id) return false;
    
    try {
      const success = await leaveService.rejectLeaveRequest(id, profile.id, reason);
      
      if (success) {
        setLeaveRequests(prev => prev.map(req => 
          req.id === id 
            ? { ...req, status: 'rejected', approved_by: profile.id, approved_at: new Date().toISOString(), rejection_reason: reason }
            : req
        ));
        toast({
          title: "Success",
          description: "Leave request rejected",
        });
      }
      
      return success;
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reject leave request",
        variant: "destructive"
      });
      return false;
    }
  }, [profile?.id, toast]);

  // Validate Malaysian compliance
  const validateMalaysianCompliance = useCallback(async () => {
    if (!companyId) return null;
    
    try {
      return await leaveService.validateMalaysianCompliance(companyId);
    } catch (error) {
      return null;
    }
  }, [companyId]);

  // Reset to Malaysian defaults
  const resetToMalaysianDefaults = useCallback(async () => {
    if (!companyId) return false;
    
    try {
      // Reset leave types
      const typesInitialized = await leaveService.initializeMalaysianLeaveTypes(companyId);
      if (!typesInitialized) return false;

      // Reset leave policy
      const policyInitialized = await leaveService.initializeMalaysianLeavePolicy(companyId);
      if (!policyInitialized) return false;

      // Refresh data
      await Promise.all([
        fetchLeaveTypes(),
        fetchLeavePolicy()
      ]);

      toast({
        title: "Success",
        description: "Reset to Malaysian defaults successfully",
      });

      return true;
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reset to Malaysian defaults",
        variant: "destructive"
      });
      return false;
    }
  }, [companyId, fetchLeaveTypes, fetchLeavePolicy, toast]);

  // Initialize data on mount
  useEffect(() => {
    if (companyId && !isInitialized) {
      const initializeData = async () => {
        try {
          // First, fetch existing data
          await Promise.all([
            fetchLeaveTypes(),
            fetchLeavePolicy(),
            fetchLeaveRequests(),
            fetchLeaveBalances()
          ]);

          // Check if leave types exist, if not, create them
          const currentLeaveTypes = await leaveService.getLeaveTypes(companyId);
          
          if (currentLeaveTypes.length === 0) {
            // Initialize Malaysian leave types
            const typesInitialized = await leaveService.initializeMalaysianLeaveTypes(companyId);
            if (typesInitialized) {
              // Refresh leave types after initialization
              await fetchLeaveTypes();
            }
          }

          // Check if leave policy exists, if not, create it
          const currentLeavePolicy = await leaveService.getLeavePolicy(companyId);
          if (!currentLeavePolicy) {
            const policyInitialized = await leaveService.initializeMalaysianLeavePolicy(companyId);
            if (policyInitialized) {
              // Refresh leave policy after initialization
              await fetchLeavePolicy();
            }
          }

          setIsInitialized(true);
        } catch (error) {
          setIsInitialized(true); // Set as initialized even if there's an error
        }
      };

      initializeData();
    }
  }, [companyId, isInitialized, fetchLeaveTypes, fetchLeavePolicy, fetchLeaveRequests, fetchLeaveBalances]);

  return {
    // State
    leaveTypes,
    leavePolicy,
    leaveRequests,
    leaveBalances,
    isLoading,
    isInitialized,
    
    // Actions
    fetchLeaveTypes,
    fetchLeavePolicy,
    fetchLeaveRequests,
    fetchLeaveBalances,
    createLeaveType,
    updateLeaveType,
    deleteLeaveType,
    updateLeavePolicy,
    createLeaveRequest,
    approveLeaveRequest,
    rejectLeaveRequest,
    validateMalaysianCompliance,
    resetToMalaysianDefaults,
    
    // Malaysian defaults
    DEFAULT_MALAYSIAN_LEAVE_TYPES,
    DEFAULT_MALAYSIAN_LEAVE_POLICY
  };
};
