
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Shield,
  Activity,
  AlertTriangle,
  Database,
  Settings,
  BarChart3,
  Clock,
  UserPlus,
  Eye
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface AdminDashboardProps {
  user: User;
}

export const AdminDashboard = ({ user }: AdminDashboardProps) => {
  // Mock data for admin dashboard
  const systemStats = {
    totalUsers: 42,
    activeUsers: 38,
    adminUsers: 4,
    pendingInvites: 3,
    systemHealth: "Good",
    lastBackup: "2 hours ago",
    activeSessionsToday: 156,
    failedLogins: 2
  };

  const recentActivity = [
    { action: "New user registered", user: "jane.doe@company.com", time: "5 minutes ago" },
    { action: "Password reset requested", user: "john.smith@company.com", time: "1 hour ago" },
    { action: "Role changed to HR Admin", user: "sarah.wilson@company.com", time: "2 hours ago" },
    { action: "User account deactivated", user: "mike.jones@company.com", time: "3 hours ago" }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Administration Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            System overview and management controls
          </p>
        </div>
        <Badge className="bg-green-100 text-green-800">
          <Activity className="w-3 h-3 mr-1" />
          System Healthy
        </Badge>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{systemStats.totalUsers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Activity className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Active Users</p>
                <p className="text-2xl font-bold text-gray-900">{systemStats.activeUsers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Shield className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Admin Users</p>
                <p className="text-2xl font-bold text-gray-900">{systemStats.adminUsers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Active Sessions</p>
                <p className="text-2xl font-bold text-gray-900">{systemStats.activeSessionsToday}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Status */}
        <Card>
          <CardHeader>
            <CardTitle>System Status</CardTitle>
            <CardDescription>Current system health and metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">System Health</span>
                <Badge className="bg-green-100 text-green-800">
                  {systemStats.systemHealth}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Last Backup</span>
                <span className="text-sm text-gray-600">{systemStats.lastBackup}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Failed Logins (24h)</span>
                <span className="text-sm text-gray-600">{systemStats.failedLogins}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Pending Invites</span>
                <span className="text-sm text-gray-600">{systemStats.pendingInvites}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest user and system events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                    <p className="text-xs text-gray-600">{activity.user}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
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
          <CardDescription>Common administrative tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button className="h-auto p-4 flex-col space-y-2">
              <UserPlus className="w-6 h-6" />
              <span>Add New User</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex-col space-y-2">
              <Eye className="w-6 h-6" />
              <span>View User Activity</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex-col space-y-2">
              <Database className="w-6 h-6" />
              <span>System Backup</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex-col space-y-2">
              <BarChart3 className="w-6 h-6" />
              <span>Generate Report</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-yellow-600" />
            <span>System Alerts</span>
          </CardTitle>
          <CardDescription>Items requiring attention</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="text-sm font-medium">3 users have pending email verifications</p>
                <p className="text-xs text-gray-600">Action may be required for account activation</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
              <Settings className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">System maintenance scheduled for this weekend</p>
                <p className="text-xs text-gray-600">Users will be notified 24 hours in advance</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
