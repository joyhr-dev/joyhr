
import { Card, CardContent } from "@/components/ui/card";
import { LeaveRequestRow } from "./LeaveRequestRow";

interface LeaveRequest {
  id: string;
  employee: string;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  status: string;
  reason: string;
}

interface LeaveRequestsListProps {
  requests: LeaveRequest[];
  canAmendLeaves: boolean;
}

export const LeaveRequestsList = ({ requests, canAmendLeaves }: LeaveRequestsListProps) => {
  return (
    <Card>
      <CardContent className="p-0">
        <div className="p-4 border-b bg-gray-50">
          <div className="grid grid-cols-6 gap-4 text-sm font-medium text-gray-600">
            <div>Employee</div>
            <div>Type</div>
            <div>Duration</div>
            <div>Dates</div>
            <div>Status</div>
            <div>Actions</div>
          </div>
        </div>
        
        <div className="divide-y">
          {requests.map((leave) => (
            <LeaveRequestRow 
              key={leave.id} 
              leave={leave} 
              canAmendLeaves={canAmendLeaves} 
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
