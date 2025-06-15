
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Clock, AlertCircle, Eye, Edit } from "lucide-react";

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

interface LeaveRequestRowProps {
  leave: LeaveRequest;
  canAmendLeaves: boolean;
}

export const LeaveRequestRow = ({ leave, canAmendLeaves }: LeaveRequestRowProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'rejected':
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="p-4 grid grid-cols-6 gap-4 items-center hover:bg-gray-50">
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm">
          {leave.employee.split(' ').map(n => n[0]).join('')}
        </div>
        <span className="font-medium">{leave.employee}</span>
      </div>
      <div>{leave.type}</div>
      <div>{leave.days} days</div>
      <div className="text-sm text-gray-600">
        {leave.startDate} to {leave.endDate}
      </div>
      <div>
        <Badge className={getStatusColor(leave.status)}>
          {getStatusIcon(leave.status)}
          <span className="ml-1 capitalize">{leave.status}</span>
        </Badge>
      </div>
      <div className="flex space-x-1">
        <Button variant="ghost" size="sm">
          <Eye className="w-4 h-4" />
        </Button>
        {canAmendLeaves && (
          <Button variant="ghost" size="sm">
            <Edit className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
};
