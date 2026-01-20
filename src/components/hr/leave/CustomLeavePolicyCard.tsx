import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useLeaveManagement } from "@/hooks/useLeaveManagement";
import { useToast } from "@/hooks/use-toast";
import { LeavePolicyService } from "@/services/leave-policy-service";
import { useAuth } from "@/hooks/useUnifiedAuth";
import { useCompanyContext } from "@/hooks/useUnifiedCompany";
import { Plus, Trash2, Save, AlertCircle, CheckCircle, Edit, Eye, EyeOff, CalendarIcon, X } from "lucide-react";
import { LeaveType } from "@/types/leave";
import { format } from "date-fns";

interface User {
  role: string;
}

interface CustomLeavePolicyCardProps {
  user: User;
}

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

export const CustomLeavePolicyCard = ({ user }: CustomLeavePolicyCardProps) => {
  const canEditSettings = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';
  const { toast } = useToast();
  const { user: authUser } = useAuth();
  const { currentCompany } = useCompanyContext();
  
  const {
    leaveTypes,
    isLoading,
    isInitialized,
    fetchLeaveTypes
  } = useLeaveManagement();

  const [customPolicies, setCustomPolicies] = useState<CustomPolicy[]>([]);
  const [policiesLoading, setPoliciesLoading] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  // Fetch policies from database
  useEffect(() => {
    const fetchPolicies = async () => {
      if (!currentCompany?.id) return;
      
      setPoliciesLoading(true);
      try {
        const policies = await LeavePolicyService.getLeavePolicies(currentCompany.id);
        // Convert database policies to component format
        const convertedPolicies: CustomPolicy[] = await Promise.all(
          policies.map(async (policy) => {
            const policyWithDetails = await LeavePolicyService.getLeavePolicyWithDetails(policy.id);
            return {
              id: policy.id,
              name: policy.name,
              description: policy.description || '',
              isActive: policy.is_active,
              startDate: policy.start_date ? new Date(policy.start_date) : undefined,
              endDate: policy.end_date ? new Date(policy.end_date) : undefined,
              createdAt: policy.created_at,
              updatedAt: policy.updated_at,
              leaveTypes: policyWithDetails?.leave_types.map(lt => ({
                leaveTypeId: lt.leave_type_id,
                leaveTypeName: lt.leave_type?.name || '',
                leaveTypeColor: lt.leave_type?.color || '#3b82f6',
                entitlementDays: lt.entitlement_days,
                requiresApproval: lt.requires_approval,
                noticePeriod: lt.notice_period,
                maxConsecutiveDays: lt.max_consecutive_days || undefined,
                canCarryOver: lt.can_carry_over,
                maxCarryOverDays: lt.max_carry_over_days || undefined,
                isActiveDuringProbation: lt.is_active_during_probation
              })) || [],
              generalSettings: {
                carryOverDays: policyWithDetails?.settings?.carry_over_days || 5,
                noticePeriod: policyWithDetails?.settings?.notice_period || 7,
                maxConsecutiveDays: policyWithDetails?.settings?.max_consecutive_days || 15,
                blackoutDates: policyWithDetails?.settings?.blackout_dates || [],
                autoApproveThreshold: policyWithDetails?.settings?.auto_approve_threshold || 3,
                requiresManagerApproval: policyWithDetails?.settings?.requires_manager_approval || true,
                requiresHRApproval: policyWithDetails?.settings?.requires_hr_approval || false
              }
            };
          })
        );
        setCustomPolicies(convertedPolicies);
      } catch (error) {
        console.error('Error fetching policies:', error);
        toast({
          title: "Error",
          description: "Failed to fetch leave policies",
          variant: "destructive"
        });
      } finally {
        setPoliciesLoading(false);
      }
    };

    fetchPolicies();
  }, [currentCompany?.id, toast]);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<CustomPolicy | null>(null);
  const [newPolicyName, setNewPolicyName] = useState('');
  const [newPolicyDescription, setNewPolicyDescription] = useState('');
  const [policyStartDate, setPolicyStartDate] = useState<Date | undefined>();
  const [policyEndDate, setPolicyEndDate] = useState<Date | undefined>();
  const [selectedLeaveTypes, setSelectedLeaveTypes] = useState<PolicyLeaveType[]>([]);
  const [generalSettings, setGeneralSettings] = useState({
    carryOverDays: 5,
    noticePeriod: 7,
    maxConsecutiveDays: 15,
    blackoutDates: ["Dec 24-31", "Jan 1-2"],
    autoApproveThreshold: 3,
    requiresManagerApproval: true,
    requiresHRApproval: false
  });

  const handleCreatePolicy = async () => {
    if (!newPolicyName.trim()) {
      toast({
        title: "Error",
        description: "Policy name is required",
        variant: "destructive"
      });
      return;
    }

    if (selectedLeaveTypes.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one leave type",
        variant: "destructive"
      });
      return;
    }

    if (!currentCompany?.id) {
      toast({
        title: "Error",
        description: "No company selected",
        variant: "destructive"
      });
      return;
    }

    try {
      const policyData = {
        name: newPolicyName.trim(),
        description: newPolicyDescription.trim(),
        is_active: true,
        start_date: policyStartDate?.toISOString().split('T')[0] || null,
        end_date: policyEndDate?.toISOString().split('T')[0] || null,
        company_id: currentCompany.id
      };

      const leaveTypesData = selectedLeaveTypes.map(lt => ({
        leave_type_id: lt.leaveTypeId,
        entitlement_days: lt.entitlementDays,
        requires_approval: lt.requiresApproval,
        notice_period: lt.noticePeriod,
        max_consecutive_days: lt.maxConsecutiveDays || null,
        can_carry_over: lt.canCarryOver,
        max_carry_over_days: lt.maxCarryOverDays || null,
        is_active_during_probation: lt.isActiveDuringProbation
      }));

      const settingsData = {
        carry_over_days: generalSettings.carryOverDays,
        notice_period: generalSettings.noticePeriod,
        max_consecutive_days: generalSettings.maxConsecutiveDays,
        blackout_dates: generalSettings.blackoutDates,
        auto_approve_threshold: generalSettings.autoApproveThreshold,
        requires_manager_approval: generalSettings.requiresManagerApproval,
        requires_hr_approval: generalSettings.requiresHRApproval
      };

      await LeavePolicyService.createLeavePolicy(policyData, leaveTypesData, settingsData);
      
      setIsCreateDialogOpen(false);
      resetForm();
      
      // Refresh policies list
      const policies = await LeavePolicyService.getLeavePolicies(currentCompany.id);
      const convertedPolicies: CustomPolicy[] = await Promise.all(
        policies.map(async (policy) => {
          const policyWithDetails = await LeavePolicyService.getLeavePolicyWithDetails(policy.id);
          return {
            id: policy.id,
            name: policy.name,
            description: policy.description || '',
            isActive: policy.is_active,
            startDate: policy.start_date ? new Date(policy.start_date) : undefined,
            endDate: policy.end_date ? new Date(policy.end_date) : undefined,
            createdAt: policy.created_at,
            updatedAt: policy.updated_at,
            leaveTypes: policyWithDetails?.leave_types.map(lt => ({
              leaveTypeId: lt.leave_type_id,
              leaveTypeName: lt.leave_type?.name || '',
              leaveTypeColor: lt.leave_type?.color || '#3b82f6',
              entitlementDays: lt.entitlement_days,
              requiresApproval: lt.requires_approval,
              noticePeriod: lt.notice_period,
              maxConsecutiveDays: lt.max_consecutive_days || undefined,
              canCarryOver: lt.can_carry_over,
              maxCarryOverDays: lt.max_carry_over_days || undefined,
              isActiveDuringProbation: lt.is_active_during_probation
            })) || [],
            generalSettings: {
              carryOverDays: policyWithDetails?.settings?.carry_over_days || 5,
              noticePeriod: policyWithDetails?.settings?.notice_period || 7,
              maxConsecutiveDays: policyWithDetails?.settings?.max_consecutive_days || 15,
              blackoutDates: policyWithDetails?.settings?.blackout_dates || [],
              autoApproveThreshold: policyWithDetails?.settings?.auto_approve_threshold || 3,
              requiresManagerApproval: policyWithDetails?.settings?.requires_manager_approval || true,
              requiresHRApproval: policyWithDetails?.settings?.requires_hr_approval || false
            }
          };
        })
      );
      setCustomPolicies(convertedPolicies);
      
      toast({
        title: "Success",
        description: `Policy "${newPolicyName.trim()}" created successfully`,
      });
    } catch (error) {
      console.error('Error creating policy:', error);
      toast({
        title: "Error",
        description: "Failed to create leave policy",
        variant: "destructive"
      });
    }
  };

  const handleEditPolicy = (policy: CustomPolicy) => {
    setEditingPolicy(policy);
    setNewPolicyName(policy.name);
    setNewPolicyDescription(policy.description);
    setPolicyStartDate(policy.startDate);
    setPolicyEndDate(policy.endDate);
    setSelectedLeaveTypes([...policy.leaveTypes]);
    setGeneralSettings({ ...policy.generalSettings });
    setIsEditDialogOpen(true);
  };

  const handleUpdatePolicy = async () => {
    if (!editingPolicy) return;

    if (selectedLeaveTypes.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one leave type",
        variant: "destructive"
      });
      return;
    }

    if (!currentCompany?.id) {
      toast({
        title: "Error",
        description: "No company selected",
        variant: "destructive"
      });
      return;
    }

    try {
      const policyData = {
        name: newPolicyName.trim(),
        description: newPolicyDescription.trim(),
        start_date: policyStartDate?.toISOString().split('T')[0] || null,
        end_date: policyEndDate?.toISOString().split('T')[0] || null
      };

      const leaveTypesData = selectedLeaveTypes.map(lt => ({
        leave_type_id: lt.leaveTypeId,
        entitlement_days: lt.entitlementDays,
        requires_approval: lt.requiresApproval,
        notice_period: lt.noticePeriod,
        max_consecutive_days: lt.maxConsecutiveDays || null,
        can_carry_over: lt.canCarryOver,
        max_carry_over_days: lt.maxCarryOverDays || null,
        is_active_during_probation: lt.isActiveDuringProbation
      }));

      const settingsData = {
        carry_over_days: generalSettings.carryOverDays,
        notice_period: generalSettings.noticePeriod,
        max_consecutive_days: generalSettings.maxConsecutiveDays,
        blackout_dates: generalSettings.blackoutDates,
        auto_approve_threshold: generalSettings.autoApproveThreshold,
        requires_manager_approval: generalSettings.requiresManagerApproval,
        requires_hr_approval: generalSettings.requiresHRApproval
      };

      await LeavePolicyService.updateLeavePolicy(editingPolicy.id, policyData, leaveTypesData, settingsData);
      
      setIsEditDialogOpen(false);
      setEditingPolicy(null);
      resetForm();
      
      // Refresh policies list
      const policies = await LeavePolicyService.getLeavePolicies(currentCompany.id);
      const convertedPolicies: CustomPolicy[] = await Promise.all(
        policies.map(async (policy) => {
          const policyWithDetails = await LeavePolicyService.getLeavePolicyWithDetails(policy.id);
          return {
            id: policy.id,
            name: policy.name,
            description: policy.description || '',
            isActive: policy.is_active,
            startDate: policy.start_date ? new Date(policy.start_date) : undefined,
            endDate: policy.end_date ? new Date(policy.end_date) : undefined,
            createdAt: policy.created_at,
            updatedAt: policy.updated_at,
            leaveTypes: policyWithDetails?.leave_types.map(lt => ({
              leaveTypeId: lt.leave_type_id,
              leaveTypeName: lt.leave_type?.name || '',
              leaveTypeColor: lt.leave_type?.color || '#3b82f6',
              entitlementDays: lt.entitlement_days,
              requiresApproval: lt.requires_approval,
              noticePeriod: lt.notice_period,
              maxConsecutiveDays: lt.max_consecutive_days || undefined,
              canCarryOver: lt.can_carry_over,
              maxCarryOverDays: lt.max_carry_over_days || undefined,
              isActiveDuringProbation: lt.is_active_during_probation
            })) || [],
            generalSettings: {
              carryOverDays: policyWithDetails?.settings?.carry_over_days || 5,
              noticePeriod: policyWithDetails?.settings?.notice_period || 7,
              maxConsecutiveDays: policyWithDetails?.settings?.max_consecutive_days || 15,
              blackoutDates: policyWithDetails?.settings?.blackout_dates || [],
              autoApproveThreshold: policyWithDetails?.settings?.auto_approve_threshold || 3,
              requiresManagerApproval: policyWithDetails?.settings?.requires_manager_approval || true,
              requiresHRApproval: policyWithDetails?.settings?.requires_hr_approval || false
            }
          };
        })
      );
      setCustomPolicies(convertedPolicies);
      
      toast({
        title: "Success",
        description: `Policy "${newPolicyName.trim()}" updated successfully`,
      });
    } catch (error) {
      console.error('Error updating policy:', error);
      toast({
        title: "Error",
        description: "Failed to update leave policy",
        variant: "destructive"
      });
    }
  };

  const handleDeletePolicy = async (policyId: string) => {
    const policy = customPolicies.find(p => p.id === policyId);
    if (!policy) return;

    try {
      await LeavePolicyService.deleteLeavePolicy(policyId);
      
      // Refresh policies list
      if (currentCompany?.id) {
        const policies = await LeavePolicyService.getLeavePolicies(currentCompany.id);
        const convertedPolicies: CustomPolicy[] = await Promise.all(
          policies.map(async (policy) => {
            const policyWithDetails = await LeavePolicyService.getLeavePolicyWithDetails(policy.id);
            return {
              id: policy.id,
              name: policy.name,
              description: policy.description || '',
              isActive: policy.is_active,
              startDate: policy.start_date ? new Date(policy.start_date) : undefined,
              endDate: policy.end_date ? new Date(policy.end_date) : undefined,
              createdAt: policy.created_at,
              updatedAt: policy.updated_at,
              leaveTypes: policyWithDetails?.leave_types.map(lt => ({
                leaveTypeId: lt.leave_type_id,
                leaveTypeName: lt.leave_type?.name || '',
                leaveTypeColor: lt.leave_type?.color || '#3b82f6',
                entitlementDays: lt.entitlement_days,
                requiresApproval: lt.requires_approval,
                noticePeriod: lt.notice_period,
                maxConsecutiveDays: lt.max_consecutive_days || undefined,
                canCarryOver: lt.can_carry_over,
                maxCarryOverDays: lt.max_carry_over_days || undefined,
                isActiveDuringProbation: lt.is_active_during_probation
              })) || [],
              generalSettings: {
                carryOverDays: policyWithDetails?.settings?.carry_over_days || 5,
                noticePeriod: policyWithDetails?.settings?.notice_period || 7,
                maxConsecutiveDays: policyWithDetails?.settings?.max_consecutive_days || 15,
                blackoutDates: policyWithDetails?.settings?.blackout_dates || [],
                autoApproveThreshold: policyWithDetails?.settings?.auto_approve_threshold || 3,
                requiresManagerApproval: policyWithDetails?.settings?.requires_manager_approval || true,
                requiresHRApproval: policyWithDetails?.settings?.requires_hr_approval || false
              }
            };
          })
        );
        setCustomPolicies(convertedPolicies);
      }
      
      toast({
        title: "Success",
        description: `Policy "${policy.name}" deleted successfully`,
      });
    } catch (error) {
      console.error('Error deleting policy:', error);
      toast({
        title: "Error",
        description: "Failed to delete leave policy",
        variant: "destructive"
      });
    }
  };

  const handleTogglePolicyStatus = async (policyId: string) => {
    const policy = customPolicies.find(p => p.id === policyId);
    if (!policy) return;

    try {
      await LeavePolicyService.toggleLeavePolicyStatus(policyId);
      
      // Refresh policies list
      if (currentCompany?.id) {
        const policies = await LeavePolicyService.getLeavePolicies(currentCompany.id);
        const convertedPolicies: CustomPolicy[] = await Promise.all(
          policies.map(async (policy) => {
            const policyWithDetails = await LeavePolicyService.getLeavePolicyWithDetails(policy.id);
            return {
              id: policy.id,
              name: policy.name,
              description: policy.description || '',
              isActive: policy.is_active,
              startDate: policy.start_date ? new Date(policy.start_date) : undefined,
              endDate: policy.end_date ? new Date(policy.end_date) : undefined,
              createdAt: policy.created_at,
              updatedAt: policy.updated_at,
              leaveTypes: policyWithDetails?.leave_types.map(lt => ({
                leaveTypeId: lt.leave_type_id,
                leaveTypeName: lt.leave_type?.name || '',
                leaveTypeColor: lt.leave_type?.color || '#3b82f6',
                entitlementDays: lt.entitlement_days,
                requiresApproval: lt.requires_approval,
                noticePeriod: lt.notice_period,
                maxConsecutiveDays: lt.max_consecutive_days || undefined,
                canCarryOver: lt.can_carry_over,
                maxCarryOverDays: lt.max_carry_over_days || undefined,
                isActiveDuringProbation: lt.is_active_during_probation
              })) || [],
              generalSettings: {
                carryOverDays: policyWithDetails?.settings?.carry_over_days || 5,
                noticePeriod: policyWithDetails?.settings?.notice_period || 7,
                maxConsecutiveDays: policyWithDetails?.settings?.max_consecutive_days || 15,
                blackoutDates: policyWithDetails?.settings?.blackout_dates || [],
                autoApproveThreshold: policyWithDetails?.settings?.auto_approve_threshold || 3,
                requiresManagerApproval: policyWithDetails?.settings?.requires_manager_approval || true,
                requiresHRApproval: policyWithDetails?.settings?.requires_hr_approval || false
              }
            };
          })
        );
        setCustomPolicies(convertedPolicies);
      }
      
      toast({
        title: "Success",
        description: `Policy "${policy.name}" ${policy.isActive ? 'deactivated' : 'activated'} successfully`,
      });
    } catch (error) {
      console.error('Error toggling policy status:', error);
      toast({
        title: "Error",
        description: "Failed to update policy status",
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setNewPolicyName('');
    setNewPolicyDescription('');
    setPolicyStartDate(undefined);
    setPolicyEndDate(undefined);
    setSelectedLeaveTypes([]);
    setGeneralSettings({
      carryOverDays: 5,
      noticePeriod: 7,
      maxConsecutiveDays: 15,
      blackoutDates: ["Dec 24-31", "Jan 1-2"],
      autoApproveThreshold: 3,
      requiresManagerApproval: true,
      requiresHRApproval: false
    });
  };

  const handleAddLeaveType = (leaveType: LeaveType) => {
    const policyLeaveType: PolicyLeaveType = {
      leaveTypeId: leaveType.id,
      leaveTypeName: leaveType.name,
      leaveTypeColor: leaveType.color,
      entitlementDays: leaveType.defaultDays,
      requiresApproval: leaveType.requiresApproval,
      noticePeriod: leaveType.noticePeriod,
      maxConsecutiveDays: leaveType.maxConsecutiveDays,
      canCarryOver: leaveType.canCarryOver,
      maxCarryOverDays: leaveType.maxCarryOverDays,
      isActiveDuringProbation: leaveType.isActiveDuringProbation
    };

    setSelectedLeaveTypes(prev => [...prev, policyLeaveType]);
  };

  const handleRemoveLeaveType = (leaveTypeId: string) => {
    setSelectedLeaveTypes(prev => prev.filter(lt => lt.leaveTypeId !== leaveTypeId));
  };

  const handleUpdateLeaveType = (leaveTypeId: string, field: keyof PolicyLeaveType, value: any) => {
    setSelectedLeaveTypes(prev => prev.map(lt => 
      lt.leaveTypeId === leaveTypeId ? { ...lt, [field]: value } : lt
    ));
  };

  const getAvailableLeaveTypes = () => {
    return leaveTypes.filter(lt => 
      !selectedLeaveTypes.some(selected => selected.leaveTypeId === lt.id)
    );
  };

  if (isLoading || !isInitialized) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (leaveTypes.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <AlertCircle className="w-5 h-5 mr-2 text-amber-500" />
            No Leave Types Available
          </CardTitle>
          <CardDescription>
            You need to create leave types in the Leave Management tab before you can create custom policies.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="text-center py-8">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">
              Please go to the <strong>Leave Management</strong> tab and create some leave types first.
            </p>
            <p className="text-sm text-gray-500">
              Once you have leave types configured, you can return here to create custom policies based on them.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center">
              <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
              Custom Leave Policies
            </CardTitle>
            <CardDescription>
              Create and manage custom leave policies with specific settings and rules.
            </CardDescription>
          </div>
          {canEditSettings && (
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Policy
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Leave Policy</DialogTitle>
                  <DialogDescription>
                    Create a custom leave policy with specific leave types and settings.
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-6">
                  {/* Basic Policy Information */}
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="policy-name">Policy Name</Label>
                      <Input
                        id="policy-name"
                        value={newPolicyName}
                        onChange={(e) => setNewPolicyName(e.target.value)}
                        placeholder="e.g., Executive Policy, Standard Policy"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="policy-description">Description</Label>
                      <Input
                        id="policy-description"
                        value={newPolicyDescription}
                        onChange={(e) => setNewPolicyDescription(e.target.value)}
                        placeholder="Brief description of this policy"
                      />
                    </div>

                    {/* Date Range */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Start Date (Optional)</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className="w-full justify-start text-left font-normal">
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {policyStartDate ? format(policyStartDate, "PPP") : "Select start date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={policyStartDate}
                              onSelect={setPolicyStartDate}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      
                      <div>
                        <Label>End Date (Optional)</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className="w-full justify-start text-left font-normal">
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {policyEndDate ? format(policyEndDate, "PPP") : "Select end date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={policyEndDate}
                              onSelect={setPolicyEndDate}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                  </div>

                  {/* Leave Types Selection */}
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium">Leave Types</h4>
                      <Select onValueChange={(value) => {
                        const leaveType = leaveTypes.find(lt => lt.id === value);
                        if (leaveType) handleAddLeaveType(leaveType);
                      }}>
                        <SelectTrigger className="w-64">
                          <SelectValue placeholder="Add leave type" />
                        </SelectTrigger>
                        <SelectContent>
                          {getAvailableLeaveTypes().map((leaveType) => (
                            <SelectItem key={leaveType.id} value={leaveType.id}>
                              <div className="flex items-center space-x-2">
                                <div 
                                  className="w-3 h-3 rounded-full" 
                                  style={{ backgroundColor: leaveType.color }}
                                />
                                <span>{leaveType.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {selectedLeaveTypes.length === 0 ? (
                      <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                        <Plus className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-500">No leave types selected</p>
                        <p className="text-sm text-gray-400">Add leave types from the dropdown above</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {selectedLeaveTypes.map((leaveType) => (
                          <div key={leaveType.leaveTypeId} className="border rounded-lg p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <div 
                                  className="w-4 h-4 rounded-full" 
                                  style={{ backgroundColor: leaveType.leaveTypeColor }}
                                />
                                <h5 className="font-medium">{leaveType.leaveTypeName}</h5>
                              </div>
                              <Button
                                onClick={() => handleRemoveLeaveType(leaveType.leaveTypeId)}
                                variant="outline"
                                size="sm"
                                className="text-red-600 hover:text-red-700"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div>
                                <Label htmlFor={`entitlement-${leaveType.leaveTypeId}`}>Entitlement Days</Label>
                                <Input
                                  id={`entitlement-${leaveType.leaveTypeId}`}
                                  type="number"
                                  value={leaveType.entitlementDays}
                                  onChange={(e) => handleUpdateLeaveType(leaveType.leaveTypeId, 'entitlementDays', parseFloat(e.target.value) || 0)}
                                  min="0"
                                  step="0.5"
                                />
                              </div>

                              <div>
                                <Label htmlFor={`notice-${leaveType.leaveTypeId}`}>Notice Period (days)</Label>
                                <Input
                                  id={`notice-${leaveType.leaveTypeId}`}
                                  type="number"
                                  value={leaveType.noticePeriod}
                                  onChange={(e) => handleUpdateLeaveType(leaveType.leaveTypeId, 'noticePeriod', parseInt(e.target.value) || 0)}
                                  min="0"
                                />
                              </div>

                              <div>
                                <Label htmlFor={`max-consecutive-${leaveType.leaveTypeId}`}>Max Consecutive Days</Label>
                                <Input
                                  id={`max-consecutive-${leaveType.leaveTypeId}`}
                                  type="number"
                                  value={leaveType.maxConsecutiveDays || ''}
                                  onChange={(e) => handleUpdateLeaveType(leaveType.leaveTypeId, 'maxConsecutiveDays', parseInt(e.target.value) || undefined)}
                                  min="1"
                                  placeholder="No limit"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div className="flex items-center space-x-2">
                                <Switch
                                  id={`approval-${leaveType.leaveTypeId}`}
                                  checked={leaveType.requiresApproval}
                                  onCheckedChange={(checked) => handleUpdateLeaveType(leaveType.leaveTypeId, 'requiresApproval', checked)}
                                />
                                <Label htmlFor={`approval-${leaveType.leaveTypeId}`}>Requires Approval</Label>
                              </div>

                              <div className="flex items-center space-x-2">
                                <Switch
                                  id={`carryover-${leaveType.leaveTypeId}`}
                                  checked={leaveType.canCarryOver}
                                  onCheckedChange={(checked) => handleUpdateLeaveType(leaveType.leaveTypeId, 'canCarryOver', checked)}
                                />
                                <Label htmlFor={`carryover-${leaveType.leaveTypeId}`}>Can Carry Over</Label>
                              </div>

                              <div className="flex items-center space-x-2">
                                <Switch
                                  id={`probation-${leaveType.leaveTypeId}`}
                                  checked={leaveType.isActiveDuringProbation}
                                  onCheckedChange={(checked) => handleUpdateLeaveType(leaveType.leaveTypeId, 'isActiveDuringProbation', checked)}
                                />
                                <Label htmlFor={`probation-${leaveType.leaveTypeId}`}>Active During Probation</Label>
                              </div>
                            </div>

                            {leaveType.canCarryOver && (
                              <div>
                                <Label htmlFor={`max-carryover-${leaveType.leaveTypeId}`}>Max Carry Over Days</Label>
                                <Input
                                  id={`max-carryover-${leaveType.leaveTypeId}`}
                                  type="number"
                                  value={leaveType.maxCarryOverDays || ''}
                                  onChange={(e) => handleUpdateLeaveType(leaveType.leaveTypeId, 'maxCarryOverDays', parseInt(e.target.value) || undefined)}
                                  min="0"
                                  placeholder="No limit"
                                />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* General Settings */}
                  <div className="border-t pt-4">
                    <h4 className="font-medium mb-4">General Settings</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="carryover-days">Default Carry Over Days</Label>
                        <Input
                          id="carryover-days"
                          type="number"
                          value={generalSettings.carryOverDays}
                          onChange={(e) => setGeneralSettings(prev => ({ ...prev, carryOverDays: parseInt(e.target.value) || 0 }))}
                          min="0"
                          step="0.5"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="notice-period">Default Notice Period (days)</Label>
                        <Input
                          id="notice-period"
                          type="number"
                          value={generalSettings.noticePeriod}
                          onChange={(e) => setGeneralSettings(prev => ({ ...prev, noticePeriod: parseInt(e.target.value) || 0 }))}
                          min="0"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="max-consecutive">Default Max Consecutive Days</Label>
                        <Input
                          id="max-consecutive"
                          type="number"
                          value={generalSettings.maxConsecutiveDays}
                          onChange={(e) => setGeneralSettings(prev => ({ ...prev, maxConsecutiveDays: parseInt(e.target.value) || 0 }))}
                          min="1"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="auto-approve">Auto Approve Threshold (days)</Label>
                        <Input
                          id="auto-approve"
                          type="number"
                          value={generalSettings.autoApproveThreshold}
                          onChange={(e) => setGeneralSettings(prev => ({ ...prev, autoApproveThreshold: parseInt(e.target.value) || 0 }))}
                          min="0"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-4 mt-4">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="manager-approval"
                          checked={generalSettings.requiresManagerApproval}
                          onCheckedChange={(checked) => setGeneralSettings(prev => ({ ...prev, requiresManagerApproval: checked }))}
                        />
                        <Label htmlFor="manager-approval">Requires Manager Approval</Label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="hr-approval"
                          checked={generalSettings.requiresHRApproval}
                          onCheckedChange={(checked) => setGeneralSettings(prev => ({ ...prev, requiresHRApproval: checked }))}
                        />
                        <Label htmlFor="hr-approval">Requires HR Approval</Label>
                      </div>
                    </div>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => {
                    setIsCreateDialogOpen(false);
                    resetForm();
                  }}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreatePolicy}>
                    Create Policy
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {customPolicies.length === 0 ? (
          <div className="text-center py-8">
            <Plus className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No custom policies created yet.</p>
            <p className="text-sm text-gray-500 mb-4">
              Create your first custom leave policy to get started.
            </p>
            {canEditSettings && (
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Policy
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {customPolicies.map((policy) => (
              <div key={policy.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div>
                      <h4 className="font-medium">{policy.name}</h4>
                      <p className="text-sm text-gray-600">{policy.description}</p>
                    </div>
                    <Badge variant={policy.isActive ? "default" : "secondary"}>
                      {policy.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      onClick={() => handleTogglePolicyStatus(policy.id)}
                      variant="outline"
                      size="sm"
                    >
                      {policy.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    
                    {canEditSettings && (
                      <>
                        <Button
                          onClick={() => handleEditPolicy(policy)}
                          variant="outline"
                          size="sm"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => handleDeletePolicy(policy.id)}
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                
                <div className="space-y-3">
                  {/* Date Range */}
                  {(policy.startDate || policy.endDate) && (
                    <div className="text-sm">
                      <span className="text-gray-500">Active Period:</span>
                      <span className="ml-1 font-medium">
                        {policy.startDate ? format(policy.startDate, "MMM dd, yyyy") : "No start date"} - 
                        {policy.endDate ? format(policy.endDate, "MMM dd, yyyy") : "No end date"}
                      </span>
                    </div>
                  )}

                  {/* Leave Types */}
                  <div>
                    <span className="text-gray-500 text-sm">Leave Types ({policy.leaveTypes.length}):</span>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {policy.leaveTypes.map((leaveType) => (
                        <Badge key={leaveType.leaveTypeId} variant="outline" className="text-xs">
                          <div 
                            className="w-2 h-2 rounded-full mr-1" 
                            style={{ backgroundColor: leaveType.leaveTypeColor }}
                          />
                          {leaveType.leaveTypeName} ({leaveType.entitlementDays}d)
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* General Settings */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Notice Period:</span>
                      <span className="ml-1 font-medium">{policy.generalSettings.noticePeriod} days</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Max Consecutive:</span>
                      <span className="ml-1 font-medium">{policy.generalSettings.maxConsecutiveDays} days</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Manager Approval:</span>
                      <span className="ml-1 font-medium">{policy.generalSettings.requiresManagerApproval ? "Yes" : "No"}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">HR Approval:</span>
                      <span className="ml-1 font-medium">{policy.generalSettings.requiresHRApproval ? "Yes" : "No"}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Edit Policy Dialog - Simplified for now */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Leave Policy</DialogTitle>
              <DialogDescription>
                Modify the settings for "{editingPolicy?.name}".
              </DialogDescription>
            </DialogHeader>
            
            {editingPolicy && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="edit-policy-name">Policy Name</Label>
                  <Input
                    id="edit-policy-name"
                    value={newPolicyName}
                    onChange={(e) => setNewPolicyName(e.target.value)}
                  />
                </div>
                
                <div>
                  <Label htmlFor="edit-policy-description">Description</Label>
                  <Input
                    id="edit-policy-description"
                    value={newPolicyDescription}
                    onChange={(e) => setNewPolicyDescription(e.target.value)}
                  />
                </div>

                <div className="text-sm text-gray-600">
                  <p>Leave types: {editingPolicy.leaveTypes.length} configured</p>
                  <p>Active period: {editingPolicy.startDate ? format(editingPolicy.startDate, "MMM dd, yyyy") : "No start date"} - {editingPolicy.endDate ? format(editingPolicy.endDate, "MMM dd, yyyy") : "No end date"}</p>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setIsEditDialogOpen(false);
                setEditingPolicy(null);
                resetForm();
              }}>
                Cancel
              </Button>
              <Button onClick={handleUpdatePolicy}>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};
