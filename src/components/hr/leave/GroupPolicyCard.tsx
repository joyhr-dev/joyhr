import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2, Users, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface GroupPolicy {
  id: string;
  name: string;
  description: string;
  groupId: string;
  groupName: string;
  leaveTypeIds: string[];
  customRules: {
    annualLeaveDays?: number;
    sickLeaveDays?: number;
    personalLeaveDays?: number;
    maternityLeaveDays?: number;
    paternityLeaveDays?: number;
    compassionateLeaveDays?: number;
    studyLeaveDays?: number;
    carryOverDays?: number;
    noticePeriod?: number;
    maxConsecutiveDays?: number;
    blackoutDates?: string[];
    autoApproveThreshold?: number;
    requiresManagerApproval?: boolean;
    requiresHRApproval?: boolean;
  };
  isActive: boolean;
  created_at: string;
  updated_at: string;
}

interface GroupPolicyCardProps {
  user: {
    role: string;
  };
}

export const GroupPolicyCard = ({ user }: GroupPolicyCardProps) => {
  const canEditSettings = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';
  const { toast } = useToast();
  
  const [groupPolicies, setGroupPolicies] = useState<GroupPolicy[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<GroupPolicy | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    groupId: '',
    groupName: '',
    leaveTypeIds: [] as string[],
    customRules: {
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
      blackoutDates: [] as string[],
      autoApproveThreshold: 3,
      requiresManagerApproval: true,
      requiresHRApproval: false
    },
    isActive: true
  });

  // Mock groups data - in real app, this would come from people management
  const mockGroups = [
    { id: '1', name: 'Engineering Team' },
    { id: '2', name: 'Sales Team' },
    { id: '3', name: 'Marketing Team' },
    { id: '4', name: 'HR Team' },
    { id: '5', name: 'Finance Team' }
  ];

  const handleCreatePolicy = () => {
    setEditingPolicy(null);
    setFormData({
      name: '',
      description: '',
      groupId: '',
      groupName: '',
      leaveTypeIds: [],
      customRules: {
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
        blackoutDates: [],
        autoApproveThreshold: 3,
        requiresManagerApproval: true,
        requiresHRApproval: false
      },
      isActive: true
    });
    setIsDialogOpen(true);
  };

  const handleEditPolicy = (policy: GroupPolicy) => {
    setEditingPolicy(policy);
    setFormData({
      name: policy.name,
      description: policy.description,
      groupId: policy.groupId,
      groupName: policy.groupName,
      leaveTypeIds: policy.leaveTypeIds,
      customRules: policy.customRules,
      isActive: policy.isActive
    });
    setIsDialogOpen(true);
  };

  const handleSavePolicy = () => {
    if (!formData.name.trim() || !formData.groupId) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    const selectedGroup = mockGroups.find(g => g.id === formData.groupId);
    if (!selectedGroup) return;

    if (editingPolicy) {
      // Update existing policy
      setGroupPolicies(prev => prev.map(p => 
        p.id === editingPolicy.id 
          ? { ...editingPolicy, ...formData, groupName: selectedGroup.name, updated_at: new Date().toISOString() }
          : p
      ));
      toast({
        title: "Success",
        description: "Group policy updated successfully",
      });
    } else {
      // Create new policy
      const newPolicy: GroupPolicy = {
        id: Date.now().toString(),
        ...formData,
        groupName: selectedGroup.name,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      setGroupPolicies(prev => [...prev, newPolicy]);
      toast({
        title: "Success",
        description: "Group policy created successfully",
      });
    }

    setIsDialogOpen(false);
  };

  const handleDeletePolicy = (policyId: string) => {
    setGroupPolicies(prev => prev.filter(p => p.id !== policyId));
    toast({
      title: "Success",
      description: "Group policy deleted successfully",
    });
  };

  const handleGroupChange = (groupId: string) => {
    const selectedGroup = mockGroups.find(g => g.id === groupId);
    setFormData(prev => ({
      ...prev,
      groupId,
      groupName: selectedGroup?.name || ''
    }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center">
          <Users className="w-4 h-4 mr-2" />
          Group Policy Management
        </CardTitle>
        <CardDescription>
          Create and manage custom leave policies for specific groups
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Create New Policy Button */}
          {canEditSettings && (
            <Button onClick={handleCreatePolicy} className="w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Create Group Policy
            </Button>
          )}

          {/* Group Policies List */}
          <div className="space-y-3">
            {groupPolicies.map((policy) => (
              <div key={policy.id} className="flex justify-between items-start p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="font-medium">{policy.name}</h4>
                    <Badge variant={policy.isActive ? "default" : "secondary"}>
                      {policy.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{policy.description}</p>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Users className="w-4 h-4" />
                    <span>{policy.groupName}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <Badge variant="outline" className="text-xs">
                      Annual: {policy.customRules.annualLeaveDays} days
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      Sick: {policy.customRules.sickLeaveDays} days
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      Personal: {policy.customRules.personalLeaveDays} days
                    </Badge>
                  </div>
                </div>
                {canEditSettings && (
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleEditPolicy(policy)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDeletePolicy(policy.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            ))}

            {groupPolicies.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No group policies configured</p>
                {canEditSettings && (
                  <Button variant="outline" className="mt-2" onClick={handleCreatePolicy}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Group Policy
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Create/Edit Policy Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingPolicy ? 'Edit Group Policy' : 'Create New Group Policy'}
              </DialogTitle>
              <DialogDescription>
                Configure custom leave policies for specific groups
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="policyName">Policy Name *</Label>
                  <Input
                    id="policyName"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Senior Staff Policy"
                  />
                </div>
                <div>
                  <Label htmlFor="groupSelect">Group *</Label>
                  <Select value={formData.groupId} onValueChange={handleGroupChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a group" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockGroups.map((group) => (
                        <SelectItem key={group.id} value={group.id}>
                          {group.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the policy and its purpose"
                  rows={3}
                />
              </div>

              {/* Custom Rules */}
              <div className="space-y-4">
                <h4 className="font-medium flex items-center">
                  <Settings className="w-4 h-4 mr-2" />
                  Custom Leave Rules
                </h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="annualLeave">Annual Leave (days)</Label>
                    <Input
                      id="annualLeave"
                      type="number"
                      min="0"
                      value={formData.customRules.annualLeaveDays}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        customRules: {
                          ...prev.customRules,
                          annualLeaveDays: parseInt(e.target.value) || 0
                        }
                      }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="sickLeave">Sick Leave (days)</Label>
                    <Input
                      id="sickLeave"
                      type="number"
                      min="0"
                      value={formData.customRules.sickLeaveDays}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        customRules: {
                          ...prev.customRules,
                          sickLeaveDays: parseInt(e.target.value) || 0
                        }
                      }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="personalLeave">Personal Leave (days)</Label>
                    <Input
                      id="personalLeave"
                      type="number"
                      min="0"
                      value={formData.customRules.personalLeaveDays}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        customRules: {
                          ...prev.customRules,
                          personalLeaveDays: parseInt(e.target.value) || 0
                        }
                      }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="maternityLeave">Maternity Leave (days)</Label>
                    <Input
                      id="maternityLeave"
                      type="number"
                      min="0"
                      value={formData.customRules.maternityLeaveDays}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        customRules: {
                          ...prev.customRules,
                          maternityLeaveDays: parseInt(e.target.value) || 0
                        }
                      }))}
                    />
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSavePolicy}>
                {editingPolicy ? 'Update Policy' : 'Create Policy'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

