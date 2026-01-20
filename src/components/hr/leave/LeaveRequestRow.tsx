
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Clock, AlertCircle, Eye, Edit, Calendar } from "lucide-react";
import { LeaveRequest } from "@/types/leave";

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
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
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
      case 'cancelled':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  const getEmployeeInitials = (name: string) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="p-4 grid grid-cols-7 gap-4 items-center hover:bg-gray-50">
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm">
          {getEmployeeInitials(leave.employeeName)}
        </div>
        <div>
          <span className="font-medium text-sm">{leave.employeeName || 'Unknown Employee'}</span>
          {leave.userId && (
            <div className="text-xs text-gray-500">ID: {leave.userId}</div>
          )}
        </div>
      </div>
      
      <div className="text-sm">
        <div className="font-medium">{leave.leaveTypeName || leave.leaveTypeId}</div>
        {leave.leaveTypeId !== leave.leaveTypeName && (
          <div className="text-xs text-gray-500">Type: {leave.leaveTypeId}</div>
        )}
      </div>
      
      <div className="text-sm">
        <div className="font-medium">{leave.daysRequested.toFixed(1)} days</div>
        {leave.daysRequested === 1 && (
          <div className="text-xs text-gray-500">Single day</div>
        )}
      </div>
      
      <div className="text-sm text-gray-600">
        <div className="flex items-center space-x-1">
          <Calendar className="w-3 h-3" />
          <span>{formatDate(leave.startDate)}</span>
        </div>
      </div>
      
      <div className="text-sm text-gray-600">
        <div className="flex items-center space-x-1">
          <Calendar className="w-3 h-3" />
          <span>{formatDate(leave.endDate)}</span>
        </div>
      </div>
      
      <div>
        <Badge className={getStatusColor(leave.status)}>
          {getStatusIcon(leave.status)}
          <span className="ml-1 capitalize">{leave.status}</span>
        </Badge>
        {leave.rejectionReason && (
          <div className="text-xs text-red-600 mt-1">
            Reason: {leave.rejectionReason}
          </div>
        )}
      </div>
      
      <div className="flex space-x-1">
        <Button variant="ghost" size="sm" title="View Details">
          <Eye className="w-4 h-4" />
        </Button>
        {canAmendLeaves && leave.status === 'pending' && (
          <Button variant="ghost" size="sm" title="Edit Request">
            <Edit className="w-4 h-4" />
          </Button>
        )}
        {canAmendLeaves && leave.status === 'pending' && (
          <div className="flex space-x-1">
            <Button 
              variant="outline" 
              size="sm" 
              className="text-green-600 border-green-600 hover:bg-green-50"
              title="Approve Request"
            >
              <CheckCircle className="w-3 h-3" />
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="text-red-600 border-red-600 hover:bg-red-50"
              title="Reject Request"
            >
              <XCircle className="w-3 h-3" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
