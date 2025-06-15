
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, User, FileText, TrendingUp, AlertCircle } from "lucide-react";
import { CircularProgress } from "../attendance/CircularProgress";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveDashboardProps {
  user: User;
}

// Mock data for leave dashboard
const leaveStats = {
  totalRequests: 24,
  pendingRequests: 3,
  approvedRequests: 18,
  rejectedRequests: 3,
  upcomingLeaves: 5
};

const recentRequests = [
  {
    id: "1",
    employee: "John Smith",
    type: "Annual Leave",
    dates: "Mar 15-19, 2024",
    days: 5,
    status: "pending",
    reason: "Family vacation"
  },
  {
    id: "2",
    employee: "Sarah Johnson",
    type: "Sick Leave",
    dates: "Mar 12, 2024",
    days: 1,
    status: "approved",
    reason: "Medical appointment"
  },
  {
    id: "3",
    employee: "Mike Wilson",
    type: "Personal Leave",
    dates: "Mar 20-21, 2024",
    days: 2,
    status: "pending",
    reason: "Personal matters"
  }
];

const leaveTypes = [
  { name: "Annual Leave", used: 12, total: 21, color: "#3b82f6" },
  { name: "Sick Leave", used: 3, total: 14, color: "#ef4444" },
  { name: "Personal Leave", used: 2, total: 7, color: "#f59e0b" },
  { name: "Maternity/Paternity", used: 0, total: 90, color: "#8b5cf6" }
];

export const LeaveDashboard = ({ user }: LeaveDashboardProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600 dark:text-blue-300" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Requests</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{leaveStats.totalRequests}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-300" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{leaveStats.pendingRequests}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-300" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Approved</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{leaveStats.approvedRequests}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <Calendar className="w-6 h-6 text-purple-600 dark:text-purple-300" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Upcoming</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{leaveStats.upcomingLeaves}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Leave Balance Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="w-5 h-5" />
              <span>Leave Balance Overview</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div className="flex flex-col items-center">
                <CircularProgress
                  value={leaveTypes[0].used}
                  max={leaveTypes[0].total}
                  color={leaveTypes[0].color}
                  label={leaveTypes[0].name}
                />
                <div className="text-center mt-2">
                  <p className="text-xs text-gray-500">{leaveTypes[0].used}/{leaveTypes[0].total} days used</p>
                </div>
              </div>
              
              <div className="flex flex-col items-center">
                <CircularProgress
                  value={leaveTypes[1].used}
                  max={leaveTypes[1].total}
                  color={leaveTypes[1].color}
                  label={leaveTypes[1].name}
                />
                <div className="text-center mt-2">
                  <p className="text-xs text-gray-500">{leaveTypes[1].used}/{leaveTypes[1].total} days used</p>
                </div>
              </div>

              <div className="flex flex-col items-center">
                <CircularProgress
                  value={leaveTypes[2].used}
                  max={leaveTypes[2].total}
                  color={leaveTypes[2].color}
                  label={leaveTypes[2].name}
                />
                <div className="text-center mt-2">
                  <p className="text-xs text-gray-500">{leaveTypes[2].used}/{leaveTypes[2].total} days used</p>
                </div>
              </div>

              <div className="flex flex-col items-center">
                <CircularProgress
                  value={leaveTypes[3].used}
                  max={leaveTypes[3].total}
                  color={leaveTypes[3].color}
                  label={leaveTypes[3].name}
                />
                <div className="text-center mt-2">
                  <p className="text-xs text-gray-500">{leaveTypes[3].used}/{leaveTypes[3].total} days used</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Leave Requests */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>Recent Requests</span>
              </div>
              <Button variant="outline" size="sm">
                View All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <p className="font-medium text-sm">{request.employee}</p>
                      <Badge className={getStatusColor(request.status)}>
                        {request.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      {request.type} • {request.dates} • {request.days} days
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {request.reason}
                    </p>
                  </div>
                  {request.status === "pending" && (
                    <div className="flex space-x-1">
                      <Button size="sm" variant="outline" className="h-7 px-2">
                        Approve
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 px-2">
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button className="h-auto p-4 flex flex-col items-center space-y-2">
              <FileText className="w-6 h-6" />
              <span>Request Leave</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
              <Calendar className="w-6 h-6" />
              <span>View Calendar</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
              <AlertCircle className="w-6 h-6" />
              <span>Leave Policies</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
