
import { Card, CardContent } from "@/components/ui/card";
import { LeaveRequestRow } from "./LeaveRequestRow";
import { LeaveRequest } from "@/types/leave";
import { RefreshCw } from "lucide-react";

interface LeaveRequestsListProps {
  requests: LeaveRequest[];
  canAmendLeaves: boolean;
  isLoading: boolean;
  onRefresh: () => void;
}

export const LeaveRequestsList = ({ 
  requests, 
  canAmendLeaves, 
  isLoading, 
  onRefresh 
}: LeaveRequestsListProps) => {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-500 mr-2" />
            <span className="text-gray-500">Loading leave requests...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (requests.length === 0) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="text-center text-gray-500">
            <p className="text-lg font-medium mb-2">No leave requests found</p>
            <p className="text-sm">There are currently no leave requests to review.</p>
            <button 
              onClick={onRefresh}
              className="mt-3 text-blue-600 hover:text-blue-800 text-sm underline"
            >
              Refresh to check for new requests
            </button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <div className="p-4 border-b bg-gray-50">
          <div className="grid grid-cols-7 gap-4 text-sm font-medium text-gray-600">
            <div>Employee</div>
            <div>Leave Type</div>
            <div>Duration</div>
            <div>Start Date</div>
            <div>End Date</div>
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
