
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Users, 
  UserPlus, 
  Building, 
  TrendingUp, 
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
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

interface PeopleDashboardProps {
  user: User;
  onAddEmployee: () => void;
}

// Mock employee data
const mockEmployees = [
  {
    id: "1",
    name: "Ahmad Rahman",
    position: "Software Engineer",
    department: "Engineering",
    joinDate: "2024-01-15",
    status: "active",
    employeeId: "EMP001",
    avatar: ""
  },
  {
    id: "2",
    name: "Siti Nurhaliza",
    position: "HR Manager",
    department: "Human Resources",
    joinDate: "2023-11-20",
    status: "active",
    employeeId: "EMP002",
    avatar: ""
  },
  {
    id: "3",
    name: "Raj Kumar",
    position: "Marketing Specialist",
    department: "Marketing",
    joinDate: "2024-03-10",
    status: "probation",
    employeeId: "EMP003",
    avatar: ""
  },
  {
    id: "4",
    name: "Lim Wei Ming",
    position: "Accountant",
    department: "Finance",
    joinDate: "2024-02-05",
    status: "active",
    employeeId: "EMP004",
    avatar: ""
  }
];

const recentActivities = [
  { action: "New hire", employee: "Raj Kumar", date: "2024-03-10", type: "hire" },
  { action: "Probation review", employee: "Ahmad Rahman", date: "2024-03-08", type: "review" },
  { action: "Contract renewal", employee: "Siti Nurhaliza", date: "2024-03-05", type: "contract" },
  { action: "Department transfer", employee: "Lim Wei Ming", date: "2024-03-02", type: "transfer" }
];

export const PeopleDashboard = ({ user, onAddEmployee }: PeopleDashboardProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'probation':
        return 'bg-yellow-100 text-yellow-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'hire':
        return <UserPlus className="w-4 h-4 text-green-600" />;
      case 'review':
        return <CheckCircle className="w-4 h-4 text-blue-600" />;
      case 'contract':
        return <Calendar className="w-4 h-4 text-purple-600" />;
      case 'transfer':
        return <Building className="w-4 h-4 text-orange-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Button onClick={onAddEmployee} className="flex-1 sm:flex-none">
          <UserPlus className="w-4 h-4 mr-2" />
          Add New Employee
        </Button>
        <Button variant="outline">
          <Building className="w-4 h-4 mr-2" />
          Bulk Import
        </Button>
        <Button variant="outline">
          <TrendingUp className="w-4 h-4 mr-2" />
          Generate Report
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockEmployees.length}</div>
            <p className="text-xs text-muted-foreground">
              +2 from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Employees</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockEmployees.filter(emp => emp.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              89% active rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">On Probation</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockEmployees.filter(emp => emp.status === 'probation').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Due for review soon
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Departments</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Array.from(new Set(mockEmployees.map(emp => emp.department))).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Across organization
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Employees */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Employees</CardTitle>
            <CardDescription>Latest additions to your team</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockEmployees.slice(0, 4).map((employee) => (
                <div key={employee.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={employee.avatar} />
                      <AvatarFallback>
                        {employee.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm">{employee.name}</p>
                      <p className="text-xs text-gray-500">{employee.position}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(employee.status)}>
                      {employee.status}
                    </Badge>
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest people management activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.action}</p>
                    <p className="text-xs text-gray-500">{activity.employee}</p>
                  </div>
                  <span className="text-xs text-gray-500">{activity.date}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
