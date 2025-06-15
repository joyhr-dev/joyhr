
import { LeaveTypesCard } from "./LeaveTypesCard";
import { ApprovalWorkflowCard } from "./ApprovalWorkflowCard";
import { LeavePoliciesCard } from "./LeavePoliciesCard";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveConfigurationProps {
  user: User;
}

export const LeaveConfiguration = ({ user }: LeaveConfigurationProps) => {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">Leave Configuration</h3>
        <p className="text-gray-600">Configure leave types, approval workflows, and policies</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        <LeaveTypesCard user={user} />
        <ApprovalWorkflowCard />
      </div>

      <LeavePoliciesCard user={user} />
    </div>
  );
};
