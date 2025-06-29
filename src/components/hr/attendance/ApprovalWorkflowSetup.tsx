import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, Settings, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAdminEmployees } from "@/hooks/useAdminEmployees";
import { ApprovalWorkflow, ApprovalWorkflowStep } from "@/types/approval";
import { Company } from "@/types/company";

interface User {
  id: string;
}

interface ApprovalWorkflowSetupProps {
  user: User | null;
  currentCompany: Company | null;
}

export const ApprovalWorkflowSetup = ({ user, currentCompany }: ApprovalWorkflowSetupProps) => {
  const { toast } = useToast();
  const { employees } = useAdminEmployees(true, currentCompany, user);
  
  const [workflows, setWorkflows] = useState<ApprovalWorkflow[]>([]);
  const [workflowSteps, setWorkflowSteps] = useState<Record<string, ApprovalWorkflowStep[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  
  const [newWorkflow, setNewWorkflow] = useState({
    workflow_name: '',
    request_type: '',
  });
  
  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null);
  const [newSteps, setNewSteps] = useState<Array<{ approver_user_id: string; is_required: boolean }>>([]);

  const requestTypes = [
    { value: 'location_request', label: 'Location Request' },
    { value: 'time_amendment', label: 'Time Amendment' },
    { value: 'late_arrival', label: 'Late Arrival' },
    { value: 'early_departure', label: 'Early Departure' },
  ];

  const fetchWorkflows = async () => {
    if (!currentCompany) return;

    setIsLoading(true);
    try {
      const { data: workflowData, error: workflowError } = await supabase
        .from('approval_workflows')
        .select('*')
        .eq('company_id', currentCompany.id)
        .order('created_at');

      if (workflowError) throw workflowError;

      const { data: stepsData, error: stepsError } = await supabase
        .from('approval_workflow_steps')
        .select('*')
        .order('step_order');

      if (stepsError) throw stepsError;

      // Type assertion to ensure proper typing for workflows
      const typedWorkflows = workflowData?.map(item => ({
        ...item,
        request_type: item.request_type as 'location_request' | 'time_amendment' | 'late_arrival' | 'early_departure'
      })) || [];

      setWorkflows(typedWorkflows);
      
      // Group steps by workflow_id
      const groupedSteps: Record<string, ApprovalWorkflowStep[]> = {};
      stepsData?.forEach(step => {
        if (!groupedSteps[step.workflow_id]) {
          groupedSteps[step.workflow_id] = [];
        }
        groupedSteps[step.workflow_id].push(step);
      });
      setWorkflowSteps(groupedSteps);

    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to fetch workflows.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createWorkflow = async () => {
    if (!user || !currentCompany || !newWorkflow.workflow_name || !newWorkflow.request_type) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const { data, error } = await supabase
        .from('approval_workflows')
        .insert({
          company_id: currentCompany.id,
          workflow_name: newWorkflow.workflow_name,
          request_type: newWorkflow.request_type,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      setNewWorkflow({ workflow_name: '', request_type: '' });
      toast({
        title: 'Success',
        description: 'Workflow created successfully.',
      });
      
      await fetchWorkflows();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create workflow.',
        variant: 'destructive',
      });
    }
  };

  const addStep = () => {
    setNewSteps([...newSteps, { approver_user_id: '', is_required: true }]);
  };

  const updateStep = (index: number, field: string, value: any) => {
    const updated = [...newSteps];
    updated[index] = { ...updated[index], [field]: value };
    setNewSteps(updated);
  };

  const removeStep = (index: number) => {
    setNewSteps(newSteps.filter((_, i) => i !== index));
  };

  const saveSteps = async () => {
    if (!selectedWorkflow || newSteps.length === 0) return;

    try {
      // Delete existing steps
      await supabase
        .from('approval_workflow_steps')
        .delete()
        .eq('workflow_id', selectedWorkflow);

      // Insert new steps
      const stepsToInsert = newSteps.map((step, index) => ({
        workflow_id: selectedWorkflow,
        step_order: index + 1,
        approver_user_id: step.approver_user_id,
        is_required: step.is_required,
      }));

      const { error } = await supabase
        .from('approval_workflow_steps')
        .insert(stepsToInsert);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Approval steps saved successfully.',
      });

      setSelectedWorkflow(null);
      setNewSteps([]);
      await fetchWorkflows();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save steps.',
        variant: 'destructive',
      });
    }
  };

  const deleteWorkflow = async (workflowId: string) => {
    try {
      const { error } = await supabase
        .from('approval_workflows')
        .delete()
        .eq('id', workflowId);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Workflow deleted successfully.',
      });

      await fetchWorkflows();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete workflow.',
        variant: 'destructive',
      });
    }
  };

  const getEmployeeName = (userId: string) => {
    const employee = employees.find(emp => emp.id === userId);
    return employee?.name || 'Unknown Employee';
  };

  useEffect(() => {
    fetchWorkflows();
  }, [currentCompany]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Create New Workflow */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>Create New Workflow</span>
          </CardTitle>
          <CardDescription>Define approval workflows for different request types</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="workflow-name">Workflow Name</Label>
              <Input
                id="workflow-name"
                value={newWorkflow.workflow_name}
                onChange={(e) => setNewWorkflow({ ...newWorkflow, workflow_name: e.target.value })}
                placeholder="e.g., Location Request Approval"
              />
            </div>
            <div>
              <Label htmlFor="request-type">Request Type</Label>
              <Select
                value={newWorkflow.request_type}
                onValueChange={(value) => setNewWorkflow({ ...newWorkflow, request_type: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select request type" />
                </SelectTrigger>
                <SelectContent>
                  {requestTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button onClick={createWorkflow} className="w-full">
            Create Workflow
          </Button>
        </CardContent>
      </Card>

      {/* Existing Workflows */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>Existing Workflows</span>
          </CardTitle>
          <CardDescription>Manage approval workflows and their steps</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {workflows.map((workflow) => (
              <div key={workflow.id} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h4 className="font-semibold">{workflow.workflow_name}</h4>
                    <p className="text-sm text-gray-600">
                      {requestTypes.find(t => t.value === workflow.request_type)?.label}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={workflow.is_active ? "default" : "secondary"}>
                      {workflow.is_active ? "Active" : "Inactive"}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedWorkflow(workflow.id);
                        const existingSteps = workflowSteps[workflow.id] || [];
                        setNewSteps(existingSteps.map(step => ({
                          approver_user_id: step.approver_user_id,
                          is_required: step.is_required,
                        })));
                      }}
                    >
                      <Users className="w-4 h-4 mr-1" />
                      Edit Steps
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => deleteWorkflow(workflow.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                
                {/* Show current steps */}
                {workflowSteps[workflow.id] && workflowSteps[workflow.id].length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm font-medium mb-2">Approval Steps:</p>
                    <div className="flex flex-wrap gap-2">
                      {workflowSteps[workflow.id].map((step, index) => (
                        <Badge key={step.id} variant="outline">
                          Step {step.step_order}: {getEmployeeName(step.approver_user_id)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {workflows.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Settings className="w-8 h-8 mx-auto mb-2" />
                <p>No workflows configured yet</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Edit Steps Modal */}
      {selectedWorkflow && (
        <Card>
          <CardHeader>
            <CardTitle>Configure Approval Steps</CardTitle>
            <CardDescription>Define the approval chain for this workflow (1-8 steps)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {newSteps.map((step, index) => (
              <div key={index} className="flex items-center space-x-4 p-3 border rounded-lg">
                <div className="flex-shrink-0">
                  <Badge>Step {index + 1}</Badge>
                </div>
                <div className="flex-1">
                  <Select
                    value={step.approver_user_id}
                    onValueChange={(value) => updateStep(index, 'approver_user_id', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select approver" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((employee) => (
                        <SelectItem key={employee.id} value={employee.id}>
                          {employee.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => removeStep(index)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
            
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={addStep}
                disabled={newSteps.length >= 8}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Step
              </Button>
              <Button onClick={saveSteps} disabled={newSteps.length === 0}>
                Save Steps
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedWorkflow(null);
                  setNewSteps([]);
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
