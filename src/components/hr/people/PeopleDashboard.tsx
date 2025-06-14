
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
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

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

const CircularMetric = ({ value, total, label, color }: { value: number; total: number; label: string; color: string }) => {
  const percentage = (value / total) * 100;
  const circumference = 2 * Math.PI * 35;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 80 80">
          <circle
            cx="40"
            cy="40"
            r="35"
            stroke="currentColor"
            strokeWidth="6"
            fill="transparent"
            className="text-gray-200 dark:text-gray-700"
          />
          <circle
            cx="40"
            cy="40"
            r="35"
            stroke={color}
            strokeWidth="6"
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-300 ease-in-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-gray-900 dark:text-gray-100">{value}</span>
        </div>
      </div>
      <p className="text-xs text-center mt-2 text-gray-600 dark:text-gray-400">{label}</p>
    </div>
  );
};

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

  const departmentData = [
    { name: 'Engineering', value: 1, color: '#8b5cf6' },
    { name: 'HR', value: 1, color: '#06b6d4' },
    { name: 'Marketing', value: 1, color: '#f59e0b' },
    { name: 'Finance', value: 1, color: '#ef4444' }
  ];

  const statusData = [
    { name: 'Active', value: mockEmployees.filter(emp => emp.status === 'active').length, color: '#22c55e' },
    { name: 'Probation', value: mockEmployees.filter(emp => emp.status === 'probation').length, color: '#eab308' },
    { name: 'Inactive', value: 0, color: '#ef4444' }
  ];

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

      {/* Circular Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <CircularMetric 
            value={mockEmployees.length} 
            total={50} 
            label="Total Employees" 
            color="#3b82f6" 
          />
        </Card>
        <Card className="p-6">
          <CircularMetric 
            value={mockEmployees.filter(emp => emp.status === 'active').length} 
            total={mockEmployees.length} 
            label="Active Rate" 
            color="#22c55e" 
          />
        </Card>
        <Card className="p-6">
          <CircularMetric 
            value={mockEmployees.filter(emp => emp.status === 'probation').length} 
            total={mockEmployees.length} 
            label="On Probation" 
            color="#eab308" 
          />
        </Card>
        <Card className="p-6">
          <CircularMetric 
            value={Array.from(new Set(mockEmployees.map(emp => emp.department))).length} 
            total={10} 
            label="Departments" 
            color="#8b5cf6" 
          />
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Department Distribution Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Department Distribution</CardTitle>
            <CardDescription>Employees by department</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                engineering: { label: "Engineering", color: "#8b5cf6" },
                hr: { label: "HR", color: "#06b6d4" },
                marketing: { label: "Marketing", color: "#f59e0b" },
                finance: { label: "Finance", color: "#ef4444" }
              }}
              className="h-48"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departmentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={30}
                    outerRadius={60}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {departmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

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
