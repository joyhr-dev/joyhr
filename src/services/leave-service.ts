
import { supabase } from "@/integrations/supabase/client";
import { 
  LeaveType, 
  LeavePolicy, 
  LeaveRequest, 
  LeaveBalance,
  ServiceProgressionRule,
  EmployeeLeaveEntitlement,
  EmployeeLeaveAdjustment,
  EmployeeLeaveSummary,
  DEFAULT_MALAYSIAN_LEAVE_TYPES,
  DEFAULT_MALAYSIAN_LEAVE_POLICY
} from "@/types/leave";

export const leaveService = {
  // Leave Types Management
  async getLeaveTypes(companyId: string): Promise<LeaveType[]> {
    try {
      const { data: leaveTypes, error } = await supabase
        .from('leave_types')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (!leaveTypes || leaveTypes.length === 0) {
        // Initialize Malaysian defaults for new companies
        const defaultTypes = DEFAULT_MALAYSIAN_LEAVE_TYPES.map((type, index) => ({
          ...type,
          id: `default-${index}`,
          companyId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }));
        
        // Insert default types into database
        const { data: insertedTypes, error: insertError } = await supabase
          .from('leave_types')
          .insert(defaultTypes.map(type => ({
            name: type.name,
            description: type.description,
            default_days: type.defaultDays,
            is_active: type.isActive,
            is_statutory: type.isStatutory,
            category: type.category,
            color: type.color,
            requires_approval: type.requiresApproval,
            auto_approve_days: type.autoApproveDays,
            notice_period: type.noticePeriod,
            max_consecutive_days: type.maxConsecutiveDays,
            can_carry_over: type.canCarryOver,
            max_carry_over_days: type.maxCarryOverDays,
            effective_from: type.effectiveFrom,
            allow_manual_override: type.allowManualOverride,
            base_entitlement: type.baseEntitlement,
            max_entitlement: type.maxEntitlement,
            service_progression: type.serviceProgression,
            yearly_reset_type: type.yearlyResetType,
            reset_date: type.resetDate,
            is_active_during_probation: type.isActiveDuringProbation,
            company_id: companyId
          })))
          .select();

        if (insertError) throw insertError;
        return insertedTypes || [];
      }

      // Transform database records to LeaveType interface
      return leaveTypes.map(record => ({
        id: record.id,
        name: record.name,
        description: record.description,
        defaultDays: record.default_days,
        isActive: record.is_active,
        isStatutory: record.is_statutory,
        category: record.category,
        color: record.color,
        requiresApproval: record.requires_approval,
        autoApproveDays: record.auto_approve_days,
        noticePeriod: record.notice_period,
        maxConsecutiveDays: record.max_consecutive_days,
        canCarryOver: record.can_carry_over,
        maxCarryOverDays: record.max_carry_over_days,
        effectiveFrom: record.effective_from,
        effectiveTo: record.effective_to,
        allowManualOverride: record.allow_manual_override,
        overrideReason: record.override_reason,
        baseEntitlement: record.base_entitlement,
        maxEntitlement: record.max_entitlement,
        serviceProgression: record.service_progression,
        yearlyResetType: record.yearly_reset_type,
        resetDate: record.reset_date,
        isActiveDuringProbation: record.is_active_during_probation,
        companyId: record.company_id,
        created_at: record.created_at,
        updated_at: record.updated_at
      }));
    } catch (error) {
      console.error('Error fetching leave types:', error);
      return [];
    }
  },

  async createLeaveType(leaveTypeData: Omit<LeaveType, 'id' | 'created_at' | 'updated_at'>): Promise<LeaveType | null> {
    try {
      const { data: newLeaveType, error } = await supabase
        .from('leave_types')
        .insert({
          name: leaveTypeData.name,
          description: leaveTypeData.description,
          default_days: leaveTypeData.defaultDays,
          is_active: leaveTypeData.isActive,
          is_statutory: leaveTypeData.isStatutory,
          category: leaveTypeData.category,
          color: leaveTypeData.color,
          requires_approval: leaveTypeData.requiresApproval,
          auto_approve_days: leaveTypeData.autoApproveDays,
          notice_period: leaveTypeData.noticePeriod,
          max_consecutive_days: leaveTypeData.maxConsecutiveDays,
          can_carry_over: leaveTypeData.canCarryOver,
          max_carry_over_days: leaveTypeData.maxCarryOverDays,
          effective_from: leaveTypeData.effectiveFrom,
          effective_to: leaveTypeData.effectiveTo,
          allow_manual_override: leaveTypeData.allowManualOverride,
          override_reason: leaveTypeData.overrideReason,
          base_entitlement: leaveTypeData.baseEntitlement,
          max_entitlement: leaveTypeData.maxEntitlement,
          service_progression: leaveTypeData.serviceProgression,
          yearly_reset_type: leaveTypeData.yearlyResetType,
          reset_date: leaveTypeData.resetDate,
          is_active_during_probation: leaveTypeData.isActiveDuringProbation,
          company_id: leaveTypeData.companyId
        })
        .select()
        .single();

      if (error) throw error;

      // Transform database record to LeaveType interface
      return {
        id: newLeaveType.id,
        name: newLeaveType.name,
        description: newLeaveType.description,
        defaultDays: newLeaveType.default_days,
        isActive: newLeaveType.is_active,
        isStatutory: newLeaveType.is_statutory,
        category: newLeaveType.category,
        color: newLeaveType.color,
        requiresApproval: newLeaveType.requires_approval,
        autoApproveDays: newLeaveType.auto_approve_days,
        noticePeriod: newLeaveType.notice_period,
        maxConsecutiveDays: newLeaveType.max_consecutive_days,
        canCarryOver: newLeaveType.can_carry_over,
        maxCarryOverDays: newLeaveType.max_carry_over_days,
        effectiveFrom: newLeaveType.effective_from,
        effectiveTo: newLeaveType.effective_to,
        allowManualOverride: newLeaveType.allow_manual_override,
        overrideReason: newLeaveType.override_reason,
        baseEntitlement: newLeaveType.base_entitlement,
        maxEntitlement: newLeaveType.max_entitlement,
        serviceProgression: newLeaveType.service_progression,
        yearlyResetType: newLeaveType.yearly_reset_type,
        resetDate: newLeaveType.reset_date,
        isActiveDuringProbation: newLeaveType.is_active_during_probation,
        companyId: newLeaveType.company_id,
        created_at: newLeaveType.created_at,
        updated_at: newLeaveType.updated_at
      };
    } catch (error) {
      console.error('Error creating leave type:', error);
      return null;
    }
  },

  async updateLeaveType(id: string, updates: Partial<LeaveType>): Promise<LeaveType | null> {
    try {
      // Map interface fields to database column names
      const updateData: any = {};
      
      if (updates.name !== undefined) updateData.name = updates.name;
      if (updates.description !== undefined) updateData.description = updates.description;
      if (updates.defaultDays !== undefined) updateData.default_days = updates.defaultDays;
      if (updates.isActive !== undefined) updateData.is_active = updates.isActive;
      if (updates.isStatutory !== undefined) updateData.is_statutory = updates.isStatutory;
      if (updates.category !== undefined) updateData.category = updates.category;
      if (updates.color !== undefined) updateData.color = updates.color;
      if (updates.requiresApproval !== undefined) updateData.requires_approval = updates.requiresApproval;
      if (updates.autoApproveDays !== undefined) updateData.auto_approve_days = updates.autoApproveDays;
      if (updates.noticePeriod !== undefined) updateData.notice_period = updates.noticePeriod;
      if (updates.maxConsecutiveDays !== undefined) updateData.max_consecutive_days = updates.maxConsecutiveDays;
      if (updates.canCarryOver !== undefined) updateData.can_carry_over = updates.canCarryOver;
      if (updates.maxCarryOverDays !== undefined) updateData.max_carry_over_days = updates.maxCarryOverDays;
      if (updates.effectiveFrom !== undefined) updateData.effective_from = updates.effectiveFrom;
      if (updates.effectiveTo !== undefined) updateData.effective_to = updates.effectiveTo;
      if (updates.allowManualOverride !== undefined) updateData.allow_manual_override = updates.allowManualOverride;
      if (updates.overrideReason !== undefined) updateData.override_reason = updates.overrideReason;
      if (updates.baseEntitlement !== undefined) updateData.base_entitlement = updates.baseEntitlement;
      if (updates.maxEntitlement !== undefined) updateData.max_entitlement = updates.maxEntitlement;
      if (updates.serviceProgression !== undefined) updateData.service_progression = updates.serviceProgression;
      if (updates.yearlyResetType !== undefined) updateData.yearly_reset_type = updates.yearlyResetType;
      if (updates.resetDate !== undefined) updateData.reset_date = updates.resetDate;
      if (updates.isActiveDuringProbation !== undefined) updateData.is_active_during_probation = updates.isActiveDuringProbation;

      const { data: updatedLeaveType, error } = await supabase
        .from('leave_types')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      // Transform database record to LeaveType interface
      return {
        id: updatedLeaveType.id,
        name: updatedLeaveType.name,
        description: updatedLeaveType.description,
        defaultDays: updatedLeaveType.default_days,
        isActive: updatedLeaveType.is_active,
        isStatutory: updatedLeaveType.is_statutory,
        category: updatedLeaveType.category,
        color: updatedLeaveType.color,
        requiresApproval: updatedLeaveType.requires_approval,
        autoApproveDays: updatedLeaveType.auto_approve_days,
        noticePeriod: updatedLeaveType.notice_period,
        maxConsecutiveDays: updatedLeaveType.max_consecutive_days,
        canCarryOver: updatedLeaveType.can_carry_over,
        maxCarryOverDays: updatedLeaveType.max_carry_over_days,
        effectiveFrom: updatedLeaveType.effective_from,
        effectiveTo: updatedLeaveType.effective_to,
        allowManualOverride: updatedLeaveType.allow_manual_override,
        overrideReason: updatedLeaveType.override_reason,
        baseEntitlement: updatedLeaveType.base_entitlement,
        maxEntitlement: updatedLeaveType.max_entitlement,
        serviceProgression: updatedLeaveType.service_progression,
        yearlyResetType: updatedLeaveType.yearly_reset_type,
        resetDate: updatedLeaveType.reset_date,
        isActiveDuringProbation: updatedLeaveType.is_active_during_probation,
        companyId: updatedLeaveType.company_id,
        created_at: updatedLeaveType.created_at,
        updated_at: updatedLeaveType.updated_at
      };
    } catch (error) {
      console.error('Error updating leave type:', error);
      return null;
    }
  },

  async deleteLeaveType(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('leave_types')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error deleting leave type:', error);
      return false;
    }
  },

  // Enhanced Leave Type Management
  async updateServiceProgression(leaveTypeId: string, progressionRules: ServiceProgressionRule[]): Promise<LeaveType | null> {
    try {
      // Find and update in cache
      for (const [companyId, types] of leaveTypesCache.entries()) {
        const typeIndex = types.findIndex(t => t.id === leaveTypeId);
        if (typeIndex !== -1) {
          const updatedType = {
            ...types[typeIndex],
            serviceProgression: progressionRules,
            updated_at: new Date().toISOString()
          };
          types[typeIndex] = updatedType;
          return updatedType;
        }
      }
      return null;
    } catch (error) {
      return null;
    }
  },

  async calculateEmployeeEntitlement(
    employeeId: string, 
    leaveTypeId: string, 
    companyId: string, 
    year: number,
    yearsOfService: number,
    startDate?: string // Employee start date for pro-rata calculation
  ): Promise<EmployeeLeaveEntitlement | null> {
    try {
      // Get the leave type
      const leaveTypes = await this.getLeaveTypes(companyId);
      const leaveType = leaveTypes.find(lt => lt.id === leaveTypeId);
      
      if (!leaveType) return null;

      // Calculate base entitlement
      let baseEntitlement = leaveType.baseEntitlement;
      
      // Calculate service bonus
      let serviceBonus = 0;
      const applicableProgression = leaveType.serviceProgression
        .filter(rule => rule.isActive && rule.yearsOfService <= yearsOfService)
        .sort((a, b) => b.yearsOfService - a.yearsOfService)[0];
      
      if (applicableProgression) {
        serviceBonus = applicableProgression.entitlementDays - leaveType.baseEntitlement;
      }

      // Calculate yearly reset dates
      const currentDate = new Date();
      const resetDate = leaveType.resetDate || '01-01';
      const [resetMonth, resetDay] = resetDate.split('-').map(Number);
      
      let lastResetDate = new Date(currentDate.getFullYear(), resetMonth - 1, resetDay);
      let nextResetDate = new Date(currentDate.getFullYear() + 1, resetMonth - 1, resetDay);
      
      // If we haven't passed this year's reset date, adjust
      if (currentDate < lastResetDate) {
        lastResetDate = new Date(currentDate.getFullYear() - 1, resetMonth - 1, resetDay);
        nextResetDate = new Date(currentDate.getFullYear(), resetMonth - 1, resetDay);
      }
      
      // Calculate days since last reset for pro-rata
      let daysSinceLastReset = Math.floor((currentDate.getTime() - lastResetDate.getTime()) / (1000 * 60 * 60 * 24));
      
      // Apply pro-rata if employee started after reset date
      if (startDate) {
        const employeeStartDate = new Date(startDate);
        if (employeeStartDate > lastResetDate) {
          const daysFromStartToReset = Math.floor((nextResetDate.getTime() - employeeStartDate.getTime()) / (1000 * 60 * 60 * 24));
          const proRataMultiplier = Math.max(0, daysFromStartToReset) / 365;
          baseEntitlement = Math.floor(baseEntitlement * proRataMultiplier);
          serviceBonus = Math.floor(serviceBonus * proRataMultiplier);
        }
      }

      const totalEntitlement = baseEntitlement + serviceBonus;

      return {
        id: `entitlement-${Date.now()}`,
        employeeId,
        leaveTypeId,
        companyId,
        year,
        baseEntitlement,
        serviceBonus,
        manualAdjustment: 0,
        totalEntitlement,
        lastResetDate: lastResetDate.toISOString(),
        nextResetDate: nextResetDate.toISOString(),
        daysSinceLastReset,
        yearsOfService,
        serviceLevel: applicableProgression?.notes || 'Standard',
        isManuallyOverridden: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    } catch (error) {
      return null;
    }
  },

  // Individual Employee Leave Management
  async adjustEmployeeLeave(
    employeeId: string,
    leaveTypeId: string,
    companyId: string,
    year: number,
    adjustmentType: 'credit' | 'deduct',
    adjustmentDays: number,
    reason: string,
    adjustedBy: string,
    referenceDocument?: string,
    notes?: string
  ): Promise<EmployeeLeaveAdjustment | null> {
    try {
      const adjustment: EmployeeLeaveAdjustment = {
        id: `adjustment-${Date.now()}`,
        employeeId,
        leaveTypeId,
        companyId,
        year,
        adjustmentType,
        adjustmentDays,
        reason,
        adjustedBy,
        adjustedAt: new Date().toISOString(),
        referenceDocument,
        notes,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // In a real implementation, this would be saved to database
      // For now, we'll just return the adjustment object
      return adjustment;
    } catch (error) {
      return null;
    }
  },

  async getEmployeeLeaveSummary(
    employeeId: string,
    companyId: string,
    year: number
  ): Promise<EmployeeLeaveSummary | null> {
    try {
      // Get leave types and calculate entitlements
      const leaveTypes = await this.getLeaveTypes(companyId);
      const leaveTypeSummaries = [];

      for (const leaveType of leaveTypes) {
        // Calculate entitlement for this leave type
        const entitlement = await this.calculateEmployeeEntitlement(
          employeeId,
          leaveType.id,
          companyId,
          year,
          0 // Would need actual years of service
        );

        if (entitlement) {
          leaveTypeSummaries.push({
            leaveTypeId: leaveType.id,
            leaveTypeName: leaveType.name,
            leaveTypeColor: leaveType.color,
            baseEntitlement: entitlement.baseEntitlement,
            serviceBonus: entitlement.serviceBonus,
            manualAdjustments: entitlement.manualAdjustment,
            totalEntitlement: entitlement.totalEntitlement,
            usedDays: 0, // Would need to calculate from leave requests
            remainingDays: entitlement.totalEntitlement,
            carriedOverDays: 0,
            lastResetDate: entitlement.lastResetDate,
            nextResetDate: entitlement.nextResetDate,
            isEligibleForReset: new Date() >= new Date(entitlement.nextResetDate)
          });
        }
      }

      const totalEntitlement = leaveTypeSummaries.reduce((sum, summary) => sum + summary.totalEntitlement, 0);
      const totalUsed = leaveTypeSummaries.reduce((sum, summary) => sum + summary.usedDays, 0);
      const totalRemaining = leaveTypeSummaries.reduce((sum, summary) => sum + summary.remainingDays, 0);

      return {
        id: `summary-${employeeId}-${year}`,
        employeeId,
        employeeName: '', // Would need to get from employee data
        employeeEmail: '', // Would need to get from employee data
        companyId,
        year,
        leaveTypeSummaries,
        totalEntitlement,
        totalUsed,
        totalRemaining,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    } catch (error) {
      return null;
    }
  },

  async resetYearlyLeaveEntitlements(
    companyId: string,
    year: number
  ): Promise<boolean> {
    try {
      // This would reset all employee leave entitlements for the new year
      // In a real implementation, this would:
      // 1. Calculate new entitlements based on service progression
      // 2. Apply carry-over rules
      // 3. Reset used days to 0
      // 4. Update reset dates
      
      return true;
    } catch (error) {
      return false;
    }
  },
  
  // Leave Policy Management
  async getLeavePolicy(companyId: string): Promise<LeavePolicy | null> {
    try {
      // Return cached policy or Malaysian defaults
      if (leavePoliciesCache.has(companyId)) {
        return leavePoliciesCache.get(companyId)!;
      }
      
      // Return Malaysian defaults for new companies
      const defaultPolicy: LeavePolicy = {
        ...DEFAULT_MALAYSIAN_LEAVE_POLICY,
        id: `default-policy-${companyId}`,
        companyId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      leavePoliciesCache.set(companyId, defaultPolicy);
      return defaultPolicy;
    } catch (error) {
      return null;
    }
  },

  async updateLeavePolicy(id: string, updates: Partial<LeavePolicy>): Promise<LeavePolicy | null> {
    try {
      // Find and update in cache
      for (const [companyId, policy] of leavePoliciesCache.entries()) {
        if (policy.id === id) {
          const updatedPolicy = {
            ...policy,
            ...updates,
            updated_at: new Date().toISOString()
          };
          leavePoliciesCache.set(companyId, updatedPolicy);
          return updatedPolicy;
        }
      }
      return null;
    } catch (error) {
      return null;
    }
  },

  // Enhanced Leave Requests Management
  async getLeaveRequests(companyId: string, filters?: {
    status?: string;
    userId?: string;
    leaveTypeId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<LeaveRequest[]> {
    try {
      // First, get all leave requests for the company
      let query = supabase
        .from('leave_requests')
        .select('*')
        .eq('company_id', companyId);

      if (filters?.status) {
        query = query.eq('status', filters.status);
      }
      if (filters?.userId) {
        query = query.eq('user_id', filters.userId);
      }
      if (filters?.leaveTypeId) {
        query = query.eq('leave_type', filters.leaveTypeId);
      }
      if (filters?.startDate) {
        query = query.gte('start_date', filters.startDate);
      }
      if (filters?.endDate) {
        query = query.lte('end_date', filters.endDate);
      }

      const { data: leaveRequests, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;

      if (!leaveRequests || leaveRequests.length === 0) {
        return [];
      }

      // Get unique user IDs to fetch employee data
      const userIds = [...new Set(leaveRequests.map(req => req.user_id))];

      // Fetch employee names
      const { data: employees } = await supabase
        .from('employees')
        .select('id, full_name, employee_id')
        .in('id', userIds);

      // Create lookup map for employees
      const employeeMap = new Map(employees?.map(emp => [emp.id, emp]) || []);

      // Transform database records to LeaveRequest interface
      return leaveRequests.map(record => {
        const employee = employeeMap.get(record.user_id);

        return {
          id: record.id,
          userId: record.user_id,
          employeeName: employee?.full_name || `Employee ${employee?.employee_id || record.user_id}`,
          leaveTypeId: record.leave_type,
          leaveTypeName: record.leave_type, // Use the leave_type text directly since we don't have a leave_types table
          startDate: record.start_date,
          endDate: record.end_date,
          daysRequested: record.days_requested,
          reason: record.reason || '',
          status: (record.status as 'pending' | 'approved' | 'rejected') || 'pending',
          approvedBy: record.approved_by || undefined,
          approvedAt: record.approved_at || undefined,
          rejectionReason: record.rejection_reason || undefined,
          attachments: [],
          companyId: record.company_id || companyId,
          created_at: record.created_at || new Date().toISOString(),
          updated_at: record.updated_at || new Date().toISOString()
        };
      });
    } catch (error) {
      console.error('Error fetching leave requests:', error);
      return [];
    }
  },

  async createLeaveRequest(requestData: Omit<LeaveRequest, 'id' | 'created_at' | 'updated_at'>): Promise<LeaveRequest | null> {
    try {
      // RLS policy issue has been resolved - HR can now create leave requests for employees
      // Map the interface fields to the actual database column names
      
      // Validate required fields
      if (!requestData.userId || !requestData.leaveTypeName || !requestData.startDate || !requestData.endDate) {
        console.error('Missing required fields:', {
          userId: requestData.userId,
          leaveTypeName: requestData.leaveTypeName,
          startDate: requestData.startDate,
          endDate: requestData.endDate
        });
        throw new Error('Missing required fields for leave request');
      }
      
      const insertData = {
        user_id: requestData.userId, // This should be the employee taking leave
        leave_type: requestData.leaveTypeName, // Database expects the leave type name, not ID
        start_date: requestData.startDate,
        end_date: requestData.endDate,
        days_requested: requestData.daysRequested,
        reason: requestData.reason || 'Leave request', // Ensure reason is not empty
        status: requestData.status,
        company_id: requestData.companyId // Try to include company_id field
      };

      console.log('Attempting to insert into leave_requests:', insertData);

      // Now using the regular supabase client since RLS policies are properly configured
      const { data, error } = await supabase
        .from('leave_requests')
        .insert(insertData)
        .select()
        .single();

      if (error) {
        console.error('Supabase error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        throw error;
      }

      console.log('Successfully inserted, returned data:', data);

      // Return the created leave request with proper mapping
      return {
        id: data.id,
        userId: data.user_id,
        employeeName: requestData.employeeName,
        leaveTypeId: requestData.leaveTypeId, // Keep the original ID for consistency
        leaveTypeName: requestData.leaveTypeName,
        startDate: data.start_date,
        endDate: data.end_date,
        daysRequested: data.days_requested,
        reason: data.reason,
        status: data.status as 'pending' | 'approved' | 'rejected',
        companyId: data.company_id || requestData.companyId || '', // Fallback to request data if field doesn't exist
        created_at: data.created_at || new Date().toISOString(),
        updated_at: data.updated_at || new Date().toISOString()
      };
    } catch (error) {
      console.error('Error creating leave request:', error);
      return null;
    }
  },

  async approveLeaveRequest(id: string, approverId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('leave_requests')
        .update({
          status: 'approved',
          approved_by: approverId,
          approved_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      return false;
    }
  },

  async rejectLeaveRequest(id: string, approverId: string, reason: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('leave_requests')
        .update({
          status: 'rejected',
          approved_by: approverId,
          approved_at: new Date().toISOString(),
          rejection_reason: reason
        })
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      return false;
    }
  },

  // Leave Balance Management
  async getLeaveBalance(userId: string, companyId: string, year?: number): Promise<LeaveBalance[]> {
    try {
      const currentYear = year || new Date().getFullYear();
      
      // For now, return a basic balance structure
      // In a real implementation, this would calculate from leave requests and policies
      const leaveTypes = await this.getLeaveTypes(companyId);
      
      return leaveTypes.map(type => ({
        id: `balance-${userId}-${type.id}-${currentYear}`,
        userId,
        leaveTypeId: type.id,
        leaveTypeName: type.name,
        totalDays: type.defaultDays,
        usedDays: 0, // Would need to calculate from leave requests
        remainingDays: type.defaultDays,
        carriedOverDays: 0,
        year: currentYear,
        companyId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));
    } catch (error) {
      return [];
    }
  },

  // Malaysian Compliance
  async validateMalaysianCompliance(companyId: string): Promise<boolean> {
    try {
      const policy = await this.getLeavePolicy(companyId);
      if (!policy) return false;

      // Basic validation - check if minimum requirements are met
      return (
        policy.annualLeaveDays >= 8 &&
        policy.sickLeaveDays >= 14 &&
        policy.maternityLeaveDays >= 60
      );
    } catch (error) {
      return false;
    }
  },

  async initializeMalaysianLeaveTypes(companyId: string): Promise<boolean> {
    try {
      const defaultTypes = DEFAULT_MALAYSIAN_LEAVE_TYPES.map((type, index) => ({
        ...type,
        id: `malaysian-${index}`,
        companyId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));

      leaveTypesCache.set(companyId, defaultTypes);
      return true;
    } catch (error) {
      return false;
    }
  },

  async initializeMalaysianLeavePolicy(companyId: string): Promise<boolean> {
    try {
      const defaultPolicy: LeavePolicy = {
        ...DEFAULT_MALAYSIAN_LEAVE_POLICY,
        id: `malaysian-policy-${companyId}`,
        companyId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      leavePoliciesCache.set(companyId, defaultPolicy);
      return true;
    } catch (error) {
      return false;
    }
  }
};