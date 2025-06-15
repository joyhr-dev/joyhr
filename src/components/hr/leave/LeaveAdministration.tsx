
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Filter, Eye, Edit, CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveAdministrationProps {
  user: User;
}

// Mock leave data
const mockLeaves = [
  { id: "1", employee: "John Doe", type: "Annual", startDate: "2024-06-20", endDate: "2024-06-24", days: 5, status: "approved", reason: "Family vacation" },
  { id: "2", employee: "Jane Smith", type: "Sick", startDate: "2024-06-18", endDate: "2024-06-18", days: 1, status: "pending", reason: "Medical appointment" },
  { id: "3", employee: "Mike Chen", type: "Annual", startDate: "2024-06-25", endDate: "2024-06-30", days: 6, status: "rejected", reason: "Holiday trip" },
  { id: "4", employee: "Sarah Johnson", type: "Maternity", startDate: "2024-07-01", endDate: "2024-09-30", days: 90, status: "approved", reason: "Maternity leave" },
];

export const LeaveAdministration = ({ user }: LeaveAdministrationProps) => {
  const canAmendLeaves = user.role === 'company_admin' || user.role === 'hr_admin';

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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Leave Administration</h3>
          <p className="text-gray-600">Manage and review all leave requests</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          <Button size="sm">
            New Request
          </Button>
        </div>
      </div>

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
            {mockLeaves.map((leave) => (
              <div key={leave.id} className="p-4 grid grid-cols-6 gap-4 items-center hover:bg-gray-50">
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
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
