import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Users, 
  Calendar, 
  Settings, 
  BarChart3, 
  Clock, 
  CheckCircle, 
  XCircle,
  User,
  Building,
  Shield,
  UserCheck,
  Calculator
} from "lucide-react";
import { LeaveManagement } from "@/components/hr/LeaveManagement";
import { UserManagement } from "@/components/hr/UserManagement";
import { PeopleManagement } from "@/components/hr/PeopleManagement";
import { PayrollManagement } from "@/components/hr/PayrollManagement";

// Mock user data
const mockUser = {
  id: "1",
  name: "John Doe",
  email: "john.doe@company.com",
  role: "company_admin", // 'employee', 'hr_admin', 'company_admin'
  avatar: "",
  department: "Engineering",
  position: "Senior Developer"
};

const HRApp = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [user] = useState(mockUser);

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'company_admin':
        return <Building className="w-4 h-4" />;
      case 'hr_admin':
        return <Shield className="w-4 h-4" />;
      default:
        return <User className="w-4 h-4" />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'company_admin':
        return 'bg-purple-100 text-purple-800';
      case 'hr_admin':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">JH</span>
              </div>
              <h1 className="text-xl font-semibold text-gray-900">JOY HR Portal</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className={getRoleBadgeColor(user.role)}>
                {getRoleIcon(user.role)}
                <span className="ml-1 capitalize">{user.role.replace('_', ' ')}</span>
              </Badge>
              <Avatar className="w-8 h-8">
                <AvatarImage src={user.avatar} />
                <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <div className="text-sm">
                <div className="font-medium text-gray-900">{user.name}</div>
                <div className="text-gray-500">{user.position}</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <nav className="w-64 bg-white border-r border-gray-200 min-h-screen">
          <div className="p-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} orientation="vertical" className="w-full">
              <TabsList className="grid grid-cols-1 w-full h-auto p-1 bg-gray-100">
                <TabsTrigger value="dashboard" className="w-full justify-start">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Dashboard
                </TabsTrigger>
                <TabsTrigger value="people" className="w-full justify-start">
                  <UserCheck className="w-4 h-4 mr-2" />
                  People Management
                </TabsTrigger>
                <TabsTrigger value="payroll" className="w-full justify-start">
                  <Calculator className="w-4 h-4 mr-2" />
                  Payroll Management
                </TabsTrigger>
                <TabsTrigger value="leave" className="w-full justify-start">
                  <Calendar className="w-4 h-4 mr-2" />
                  Leave Management
                </TabsTrigger>
                {(user.role === 'company_admin' || user.role === 'hr_admin') && (
                  <TabsTrigger value="users" className="w-full justify-start">
                    <Users className="w-4 h-4 mr-2" />
                    User Management
                  </TabsTrigger>
                )}
                <TabsTrigger value="settings" className="w-full justify-start">
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsContent value="dashboard" className="mt-0">
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h2>
                  <p className="text-gray-600">Welcome back, {user.name}!</p>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Pending Leaves</CardTitle>
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">3</div>
                      <p className="text-xs text-muted-foreground">
                        +2 from last week
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Approved Leaves</CardTitle>
                      <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">12</div>
                      <p className="text-xs text-muted-foreground">
                        This month
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Team Members</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">24</div>
                      <p className="text-xs text-muted-foreground">
                        Active employees
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Leave Balance</CardTitle>
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">18</div>
                      <p className="text-xs text-muted-foreground">
                        Days remaining
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Activity */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>Latest updates from your team</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-4">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Leave request approved</p>
                          <p className="text-xs text-gray-500">Sarah Johnson's annual leave for next week</p>
                        </div>
                        <span className="text-xs text-gray-500">2 hours ago</span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <Clock className="w-5 h-5 text-yellow-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">New leave request</p>
                          <p className="text-xs text-gray-500">Mike Chen submitted sick leave request</p>
                        </div>
                        <span className="text-xs text-gray-500">4 hours ago</span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <XCircle className="w-5 h-5 text-red-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Leave request declined</p>
                          <p className="text-xs text-gray-500">Insufficient leave balance</p>
                        </div>
                        <span className="text-xs text-gray-500">1 day ago</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="people" className="mt-0">
              <PeopleManagement user={user} />
            </TabsContent>

            <TabsContent value="payroll" className="mt-0">
              <PayrollManagement user={user} />
            </TabsContent>

            <TabsContent value="leave" className="mt-0">
              <LeaveManagement user={user} />
            </TabsContent>

            {(user.role === 'company_admin' || user.role === 'hr_admin') && (
              <TabsContent value="users" className="mt-0">
                <UserManagement user={user} />
              </TabsContent>
            )}

            <TabsContent value="settings" className="mt-0">
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Settings</h2>
                  <p className="text-gray-600">Manage your account and preferences</p>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Profile Settings</CardTitle>
                    <CardDescription>Update your personal information</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">Profile settings coming soon...</p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
};

export default HRApp;
