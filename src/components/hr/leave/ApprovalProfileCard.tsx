import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2, Users, Workflow, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ApprovalStep {
  id: string;
  order: number;
  approverType: 'manager' | 'hr' | 'specific_user' | 'role_based';
  approverId?: string;
  role?: string;
  isRequired: boolean;
  autoApproveIf?: string;
}

interface ApprovalProfile {
  id: string;
  name: string;
  description: string;
  groupId: string;
  groupName: string;
  steps: ApprovalStep[];
  isActive: boolean;
  created_at: string;
  updated_at: string;
}

interface ApprovalProfileCardProps {
  user: {
    role: string;
  };
}

export const ApprovalProfileCard = ({ user }: ApprovalProfileCardProps) => {
  const canEditSettings = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';
  const { toast } = useToast();
  
  const [approvalProfiles, setApprovalProfiles] = useState<ApprovalProfile[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<ApprovalProfile | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    groupId: '',
    groupName: '',
    steps: [] as ApprovalStep[],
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

  const approverTypes = [
    { value: 'manager', label: 'Direct Manager' },
    { value: 'hr', label: 'HR Department' },
    { value: 'specific_user', label: 'Specific User' },
    { value: 'role_based', label: 'Role-based' }
  ];

  const handleCreateProfile = () => {
    setEditingProfile(null);
    setFormData({
      name: '',
      description: '',
      groupId: '',
      groupName: '',
      steps: [],
      isActive: true
    });
    setIsDialogOpen(true);
  };

  const handleEditProfile = (profile: ApprovalProfile) => {
    setEditingProfile(profile);
    setFormData({
      name: profile.name,
      description: profile.description,
      groupId: profile.groupId,
      groupName: profile.groupName,
      steps: profile.steps,
      isActive: profile.isActive
    });
    setIsDialogOpen(true);
  };

  const handleSaveProfile = () => {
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

    if (editingProfile) {
      // Update existing profile
      setApprovalProfiles(prev => prev.map(p => 
        p.id === editingProfile.id 
          ? { ...editingProfile, ...formData, groupName: selectedGroup.name, updated_at: new Date().toISOString() }
          : p
      ));
      toast({
        title: "Success",
        description: "Approval profile updated successfully",
      });
    } else {
      // Create new profile
      const newProfile: ApprovalProfile = {
        id: Date.now().toString(),
        ...formData,
        groupName: selectedGroup.name,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      setApprovalProfiles(prev => [...prev, newProfile]);
      toast({
        title: "Success",
        description: "Approval profile created successfully",
      });
    }

    setIsDialogOpen(false);
  };

  const handleDeleteProfile = (profileId: string) => {
    setApprovalProfiles(prev => prev.filter(p => p.id !== profileId));
    toast({
      title: "Success",
      description: "Approval profile deleted successfully",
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

  const handleAddStep = () => {
    const newStep: ApprovalStep = {
      id: Date.now().toString(),
      order: formData.steps.length + 1,
      approverType: 'manager',
      isRequired: true,
      autoApproveIf: ''
    };
    setFormData(prev => ({
      ...prev,
      steps: [...prev.steps, newStep]
    }));
  };

  const handleUpdateStep = (stepId: string, updates: Partial<ApprovalStep>) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.map(step => 
        step.id === stepId ? { ...step, ...updates } : step
      )
    }));
  };

  const handleDeleteStep = (stepId: string) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.filter(step => step.id !== stepId)
    }));
  };

  const getStepDescription = (step: ApprovalStep) => {
    switch (step.approverType) {
      case 'manager':
        return 'Direct manager must approve requests';
      case 'hr':
        return 'HR department review and approval';
      case 'specific_user':
        return `Approved by specific user (ID: ${step.approverId || 'Not set'})`;
      case 'role_based':
        return `Approved by users with role: ${step.role || 'Not set'}`;
      default:
        return 'Approval step';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center">
          <Workflow className="w-4 h-4 mr-2" />
          Approval Profile Management
        </CardTitle>
        <CardDescription>
          Create and manage custom approval profiles for specific groups
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Create New Profile Button */}
          {canEditSettings && (
            <Button onClick={handleCreateProfile} className="w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Create Approval Profile
            </Button>
          )}

          {/* Approval Profiles List */}
          <div className="space-y-3">
            {approvalProfiles.map((profile) => (
              <div key={profile.id} className="flex justify-between items-start p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="font-medium">{profile.name}</h4>
                    <Badge variant={profile.isActive ? "default" : "secondary"}>
                      {profile.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{profile.description}</p>
                  <div className="flex items-center space-x-2 text-sm text-gray-500 mb-2">
                    <Users className="w-4 h-4" />
                    <span>{profile.groupName}</span>
                  </div>
                  <div className="space-y-2">
                    {profile.steps.map((step, index) => (
                      <div key={step.id} className="flex items-center space-x-2 text-sm">
                        <Badge variant="outline" className="text-xs">
                          Step {index + 1}: {approverTypes.find(t => t.value === step.approverType)?.label}
                        </Badge>
                        {step.autoApproveIf && (
                          <Badge variant="outline" className="text-xs">
                            Auto: {step.autoApproveIf}
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                {canEditSettings && (
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleEditProfile(profile)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDeleteProfile(profile.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            ))}

            {approvalProfiles.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Workflow className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No approval profiles configured</p>
                {canEditSettings && (
                  <Button variant="outline" className="mt-2" onClick={handleCreateProfile}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Approval Profile
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Create/Edit Profile Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProfile ? 'Edit Approval Profile' : 'Create New Approval Profile'}
              </DialogTitle>
              <DialogDescription>
                Configure custom approval workflows for specific groups
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="profileName">Profile Name *</Label>
                  <Input
                    id="profileName"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Senior Staff Approval"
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
                  placeholder="Describe the approval profile and its purpose"
                  rows={3}
                />
              </div>

              {/* Approval Steps */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium flex items-center">
                    <Settings className="w-4 h-4 mr-2" />
                    Approval Steps
                  </h4>
                  <Button onClick={handleAddStep} size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Step
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {formData.steps.map((step, index) => (
                    <div key={step.id} className="p-4 border rounded-lg bg-gray-50">
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="font-medium">Step {index + 1}</h5>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDeleteStep(step.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div>
                          <Label htmlFor={`approverType-${step.id}`}>Approver Type</Label>
                          <Select 
                            value={step.approverType} 
                            onValueChange={(value: ApprovalStep['approverType']) => 
                              handleUpdateStep(step.id, { approverType: value })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {approverTypes.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor={`order-${step.id}`}>Order</Label>
                          <Input
                            id={`order-${step.id}`}
                            type="number"
                            min="1"
                            value={step.order}
                            onChange={(e) => handleUpdateStep(step.id, { 
                              order: parseInt(e.target.value) || 1 
                            })}
                          />
                        </div>
                      </div>

                      {(step.approverType === 'specific_user' || step.approverType === 'role_based') && (
                        <div className="mb-3">
                          <Label htmlFor={`approverId-${step.id}`}>
                            {step.approverType === 'specific_user' ? 'User ID' : 'Role'}
                          </Label>
                          <Input
                            id={`approverId-${step.id}`}
                            value={step.approverType === 'specific_user' ? step.approverId || '' : step.role || ''}
                            onChange={(e) => {
                              if (step.approverType === 'specific_user') {
                                handleUpdateStep(step.id, { approverId: e.target.value });
                              } else {
                                handleUpdateStep(step.id, { role: e.target.value });
                              }
                            }}
                            placeholder={step.approverType === 'specific_user' ? 'Enter user ID' : 'Enter role name'}
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div className="flex items-center space-x-2">
                          <Switch
                            id={`isRequired-${step.id}`}
                            checked={step.isRequired}
                            onCheckedChange={(checked) => handleUpdateStep(step.id, { isRequired: checked })}
                          />
                          <Label htmlFor={`isRequired-${step.id}`}>Required Step</Label>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor={`autoApproveIf-${step.id}`}>Auto-approve Condition (Optional)</Label>
                        <Input
                          id={`autoApproveIf-${step.id}`}
                          value={step.autoApproveIf || ''}
                          onChange={(e) => handleUpdateStep(step.id, { autoApproveIf: e.target.value })}
                          placeholder="e.g., days &lt;= 3, type === 'sick'"
                        />
                        <p className="text-sm text-gray-600 mt-1">
                          Leave empty for manual approval. Use conditions like &quot;days &lt;= 3&quot; for auto-approval.
                        </p>
                      </div>
                    </div>
                  ))}

                  {formData.steps.length === 0 && (
                    <div className="text-center py-8 text-gray-500 border rounded-lg">
                      <Settings className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No approval steps configured</p>
                      <Button variant="outline" className="mt-2" onClick={handleAddStep}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add First Step
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveProfile}>
                {editingProfile ? 'Update Profile' : 'Create Profile'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

