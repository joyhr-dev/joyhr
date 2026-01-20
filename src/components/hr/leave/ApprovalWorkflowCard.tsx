
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Edit, Plus, Trash2, Save, X } from "lucide-react";
import { useLeaveManagement } from "@/hooks/useLeaveManagement";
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

interface ApprovalWorkflowCardProps {
  user: {
    role: string;
  };
}

const defaultWorkflowSteps: ApprovalStep[] = [
  {
    id: "1",
    order: 1,
    approverType: "manager",
    isRequired: true,
    autoApproveIf: "days <= 3"
  },
  {
    id: "2",
    order: 2,
    approverType: "hr",
    isRequired: false,
    autoApproveIf: "days <= 1"
  }
];

export const ApprovalWorkflowCard = ({ user }: ApprovalWorkflowCardProps) => {
  const canEditSettings = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';
  const { toast } = useToast();
  
  const [workflowSteps, setWorkflowSteps] = useState<ApprovalStep[]>(defaultWorkflowSteps);
  const [isEditing, setIsEditing] = useState(false);
  const [editingStep, setEditingStep] = useState<ApprovalStep | null>(null);

  const approverTypes = [
    { value: 'manager', label: 'Direct Manager' },
    { value: 'hr', label: 'HR Department' },
    { value: 'specific_user', label: 'Specific User' },
    { value: 'role_based', label: 'Role-based' }
  ];

  const handleEditStep = (step: ApprovalStep) => {
    setEditingStep({ ...step });
    setIsEditing(true);
  };

  const handleAddStep = () => {
    const newStep: ApprovalStep = {
      id: Date.now().toString(),
      order: workflowSteps.length + 1,
      approverType: 'manager',
      isRequired: true,
      autoApproveIf: ''
    };
    setEditingStep(newStep);
    setIsEditing(true);
  };

  const handleSaveStep = () => {
    if (!editingStep) return;

    if (editingStep.id === 'new') {
      // Add new step
      const newStep = { ...editingStep, id: Date.now().toString() };
      setWorkflowSteps(prev => [...prev, newStep]);
    } else {
      // Update existing step
      setWorkflowSteps(prev => prev.map(step => 
        step.id === editingStep.id ? editingStep : step
      ));
    }

    setEditingStep(null);
    setIsEditing(false);
    toast({
      title: "Success",
      description: "Approval step saved successfully",
    });
  };

  const handleDeleteStep = (stepId: string) => {
    setWorkflowSteps(prev => prev.filter(step => step.id !== stepId));
    toast({
      title: "Success",
      description: "Approval step deleted successfully",
    });
  };

  const handleCancelEdit = () => {
    setEditingStep(null);
    setIsEditing(false);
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

  const getStepStatus = (step: ApprovalStep) => {
    if (step.autoApproveIf) {
      return `Auto-approve: ${step.autoApproveIf}`;
    }
    return step.isRequired ? 'Required' : 'Optional';
  };

  const getStepStatusColor = (step: ApprovalStep) => {
    if (step.autoApproveIf) {
      return 'bg-green-100 text-green-800';
    }
    return step.isRequired ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center justify-between">
          <span>Approval Workflow</span>
          {canEditSettings && (
            <div className="flex items-center space-x-2">
              {isEditing ? (
                <>
                  <Button variant="outline" size="sm" onClick={handleCancelEdit}>
                    <X className="w-4 h-4 mr-1" />
                    Cancel
                  </Button>
                  <Button size="sm" onClick={handleSaveStep}>
                    <Save className="w-4 h-4 mr-1" />
                    Save
                  </Button>
                </>
              ) : (
                <Button size="sm" onClick={handleAddStep}>
                  <Plus className="w-4 h-4 mr-1" />
                  Add Step
                </Button>
              )}
            </div>
          )}
        </CardTitle>
        <CardDescription>Configure approval processes and rules</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {workflowSteps.map((step) => (
            <div key={step.id} className="flex justify-between items-center p-3 border rounded-lg">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="font-medium">Step {step.order}</span>
                  <Badge variant="outline" className="text-xs">
                    {approverTypes.find(t => t.value === step.approverType)?.label}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">{getStepDescription(step)}</p>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge className={getStepStatusColor(step)}>
                    {getStepStatus(step)}
                  </Badge>
                  {step.autoApproveIf && (
                    <Badge variant="outline" className="text-xs">
                      Auto-approve: {step.autoApproveIf}
                    </Badge>
                  )}
                </div>
              </div>
              {canEditSettings && (
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleEditStep(step)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleDeleteStep(step.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          ))}

          {/* Edit/Add Step Form */}
          {isEditing && editingStep && (
            <div className="p-4 border rounded-lg bg-gray-50">
              <h4 className="font-medium mb-4">
                {editingStep.id === 'new' ? 'Add New Step' : 'Edit Step'}
              </h4>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <Label htmlFor="approverType">Approver Type</Label>
                  <Select 
                    value={editingStep.approverType} 
                    onValueChange={(value: ApprovalStep['approverType']) => 
                      setEditingStep(prev => prev ? { ...prev, approverType: value } : null)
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
                  <Label htmlFor="order">Order</Label>
                  <Input
                    id="order"
                    type="number"
                    min="1"
                    value={editingStep.order}
                    onChange={(e) => setEditingStep(prev => 
                      prev ? { ...prev, order: parseInt(e.target.value) || 1 } : null
                    )}
                  />
                </div>
              </div>

              {(editingStep.approverType === 'specific_user' || editingStep.approverType === 'role_based') && (
                <div className="mb-4">
                  <Label htmlFor="approverId">
                    {editingStep.approverType === 'specific_user' ? 'User ID' : 'Role'}
                  </Label>
                  <Input
                    id="approverId"
                    value={editingStep.approverType === 'specific_user' ? editingStep.approverId || '' : editingStep.role || ''}
                    onChange={(e) => setEditingStep(prev => {
                      if (!prev) return null;
                      if (editingStep.approverType === 'specific_user') {
                        return { ...prev, approverId: e.target.value };
                      } else {
                        return { ...prev, role: e.target.value };
                      }
                    })}
                    placeholder={editingStep.approverType === 'specific_user' ? 'Enter user ID' : 'Enter role name'}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isRequired"
                    checked={editingStep.isRequired}
                    onCheckedChange={(checked) => setEditingStep(prev => 
                      prev ? { ...prev, isRequired: checked } : null
                    )}
                  />
                  <Label htmlFor="isRequired">Required Step</Label>
                </div>
              </div>

              <div>
                <Label htmlFor="autoApproveIf">Auto-approve Condition (Optional)</Label>
                <Input
                  id="autoApproveIf"
                  value={editingStep.autoApproveIf || ''}
                  onChange={(e) => setEditingStep(prev => 
                    prev ? { ...prev, autoApproveIf: e.target.value } : null
                  )}
                  placeholder="e.g., days &lt;= 3, type === 'sick'"
                />
                <p className="text-sm text-gray-600 mt-1">
                  Leave empty for manual approval. Use conditions like &quot;days &lt;= 3&quot; for auto-approval.
                </p>
              </div>
            </div>
          )}

          {workflowSteps.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <p>No approval steps configured</p>
              {canEditSettings && (
                <Button variant="outline" className="mt-2" onClick={handleAddStep}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Step
                </Button>
              )}
            </div>
          )}

          {/* Malaysian Compliance Note */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h5 className="font-medium text-blue-900 mb-2">Malaysian Compliance Note</h5>
            <p className="text-sm text-blue-700">
              For Malaysian companies, ensure your approval workflow complies with local labor laws. 
              Consider auto-approval for short sick leave (1-2 days) and require manager approval for longer absences.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
