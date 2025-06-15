
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const workflowSteps = [
  {
    name: "Direct Manager Approval",
    description: "Manager must approve requests",
    status: "Required"
  },
  {
    name: "HR Review",
    description: "HR department review", 
    status: "Optional"
  },
  {
    name: "Auto-approve Short Leave",
    description: "Auto-approve requests under 3 days",
    status: "Enabled"
  },
  {
    name: "Advance Notice",
    description: "Minimum notice period",
    status: "7 days"
  }
];

export const ApprovalWorkflowCard = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Approval Workflow</CardTitle>
        <CardDescription>Configure approval processes and rules</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {workflowSteps.map((step, index) => (
            <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
              <div>
                <span className="font-medium">{step.name}</span>
                <p className="text-sm text-gray-600">{step.description}</p>
              </div>
              <Badge variant="outline">{step.status}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
