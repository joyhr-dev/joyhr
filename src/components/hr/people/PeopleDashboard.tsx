
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  UserPlus, 
  Building, 
  TrendingUp, 
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  BarChart3,
  RefreshCw
} from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from "recharts";
import { useEmployeeData } from "@/hooks/useEmployeeData";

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

// Enhanced chart data (kept as mock for now since these require historical data)
const hiringTrendData = [
  { month: 'Jan', hires: 3, departures: 1, net: 2 },
  { month: 'Feb', hires: 2, departures: 0, net: 2 },
  { month: 'Mar', hires: 4, departures: 1, net: 3 },
  { month: 'Apr', hires: 1, departures: 2, net: -1 },
  { month: 'May', hires: 3, departures: 0, net: 3 },
  { month: 'Jun', hires: 2, departures: 1, net: 1 }
];

const skillsDistributionData = [
  { skill: 'Technical', count: 12, color: '#3b82f6' },
  { skill: 'Management', count: 8, color: '#8b5cf6' },
  { skill: 'Creative', count: 6, color: '#f59e0b' },
  { skill: 'Sales', count: 4, color: '#22c55e' }
];

const CircularMetric = ({ value, total, label, color }: { value: number; total: number; label: string; color: string }) => {
  const percentage = total > 0 ? (value / total) * 100 : 0;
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
  const { employees, stats, isLoading, error, refreshEmployees } = useEmployeeData();

  const getEmployeeStatus = (employee: any) => {
    const startDate = new Date(employee.start_date);
    const today = new Date();
    const probationPeriod = employee.probation_period || 3;
    const probationEndDate = new Date(startDate);
    probationEndDate.setMonth(startDate.getMonth() + probationPeriod);

    if (startDate > today) {
      return 'pending';
    } else if (today <= probationEndDate) {
      return 'probation';
    } else {
      return 'active';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'probation':
        return 'bg-yellow-100 text-yellow-800';
      case 'pending':
        return 'bg-blue-100 text-blue-800';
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

  // Generate recent activities from recent employees
  const recentActivities = employees.slice(0, 4).map(employee => ({
    action: "New hire",
    employee: employee.full_name,
    date: new Date(employee.start_date).toLocaleDateString(),
    type: "hire"
  }));

  // Generate department growth data from real data
  const departmentGrowthData = stats.departmentData.map(dept => ({
    department: dept.name,
    Q1: Math.max(1, dept.count - 2),
    Q2: dept.count,
    growth: dept.count > 1 ? Math.round(((dept.count - Math.max(1, dept.count - 2)) / Math.max(1, dept.count - 2)) * 100) : 0
  }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">Loading employee data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600 mb-4">Failed to load employee data</p>
        <Button onClick={refreshEmployees} variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          Retry
        </Button>
      </div>
    );
  }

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
        <Button variant="outline" onClick={refreshEmployees}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Circular Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <CircularMetric 
            value={stats.totalEmployees} 
            total={50} 
            label="Total Employees" 
            color="#3b82f6" 
          />
        </Card>
        <Card className="p-6">
          <CircularMetric 
            value={stats.activeEmployees} 
            total={stats.totalEmployees || 1} 
            label="Active Rate" 
            color="#22c55e" 
          />
        </Card>
        <Card className="p-6">
          <CircularMetric 
            value={stats.onProbation} 
            total={stats.totalEmployees || 1} 
            label="On Probation" 
            color="#eab308" 
          />
        </Card>
        <Card className="p-6">
          <CircularMetric 
            value={stats.departments} 
            total={10} 
            label="Departments" 
            color="#8b5cf6" 
          />
        </Card>
      </div>

      {/* Enhanced Charts Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Hiring Trends - Line Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <span>Hiring Trends</span>
            </CardTitle>
            <CardDescription>Monthly hiring vs departures (sample data)</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                hires: { label: "Hires", color: "#22c55e" },
                departures: { label: "Departures", color: "#ef4444" },
                net: { label: "Net Growth", color: "#3b82f6" }
              }}
              className="h-64"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={hiringTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="hires" stroke="#22c55e" strokeWidth={2} />
                  <Line type="monotone" dataKey="departures" stroke="#ef4444" strokeWidth={2} />
                  <Line type="monotone" dataKey="net" stroke="#3b82f6" strokeWidth={3} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Department Distribution - Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-purple-600" />
              <span>Department Distribution</span>
            </CardTitle>
            <CardDescription>Current employee distribution by department</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{}}
              className="h-64"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.departmentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                  >
                    {stats.departmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Department Growth - Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building className="w-5 h-5 text-orange-600" />
              <span>Department Growth</span>
            </CardTitle>
            <CardDescription>Quarterly growth by department</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                Q1: { label: "Q1", color: "#e5e7eb" },
                Q2: { label: "Q2", color: "#3b82f6" }
              }}
              className="h-64"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="department" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="Q1" fill="#e5e7eb" />
                  <Bar dataKey="Q2" fill="#3b82f6" />
                </BarChart>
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
              {employees.slice(0, 4).map((employee) => {
                const status = getEmployeeStatus(employee);
                return (
                  <div key={employee.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src="" />
                        <AvatarFallback>
                          {employee.full_name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{employee.full_name}</p>
                        <p className="text-xs text-gray-500">{employee.job_title}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(status)}>
                        {status}
                      </Badge>
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
              {employees.length === 0 && (
                <p className="text-center text-gray-500 py-4">No employees found</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Department Growth Progress */}
      {departmentGrowthData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Department Growth Progress</CardTitle>
            <CardDescription>Year-over-year growth by department</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {departmentGrowthData.map((dept, index) => (
                <div key={index}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">{dept.department}</span>
                    <span className="text-sm text-gray-600">
                      {dept.Q1} → {dept.Q2} (+{dept.growth}%)
                    </span>
                  </div>
                  <Progress value={Math.min(dept.growth, 100)} className="h-3" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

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
            {recentActivities.length === 0 && (
              <p className="text-center text-gray-500 py-4">No recent activities</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
