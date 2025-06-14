import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { 
  Calendar as CalendarIcon, 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Edit,
  Filter,
  Download,
  Eye,
  BarChart3,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from "recharts";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveManagementProps {
  user: User;
}

// Mock leave data
const mockLeaves = [
  { id: "1", employee: "John Doe", type: "Annual", startDate: "2024-06-20", endDate: "2024-06-24", days: 5, status: "approved", reason: "Family vacation" },
  { id: "2", employee: "Jane Smith", type: "Sick", startDate: "2024-06-18", endDate: "2024-06-18", days: 1, status: "pending", reason: "Medical appointment" },
  { id: "3", employee: "Mike Chen", type: "Annual", startDate: "2024-06-25", endDate: "2024-06-30", days: 6, status: "rejected", reason: "Holiday trip" },
  { id: "4", employee: "Sarah Johnson", type: "Maternity", startDate: "2024-07-01", endDate: "2024-09-30", days: 90, status: "approved", reason: "Maternity leave" },
];

// Chart data
const leaveTypeData = [
  { name: 'Annual', value: 45, color: '#3b82f6' },
  { name: 'Sick', value: 18, color: '#ef4444' },
  { name: 'Personal', value: 12, color: '#f59e0b' },
  { name: 'Maternity', value: 8, color: '#8b5cf6' },
  { name: 'Emergency', value: 5, color: '#06b6d4' }
];

const monthlyTrendData = [
  { month: 'Jan', requests: 12, approved: 10, rejected: 2 },
  { month: 'Feb', requests: 15, approved: 13, rejected: 2 },
  { month: 'Mar', requests: 18, approved: 16, rejected: 2 },
  { month: 'Apr', requests: 22, approved: 20, rejected: 2 },
  { month: 'May', requests: 25, approved: 22, rejected: 3 },
  { month: 'Jun', requests: 28, approved: 24, rejected: 4 }
];

const departmentLeaveData = [
  { department: 'Engineering', total: 45, used: 32, remaining: 13 },
  { department: 'Marketing', total: 35, used: 28, remaining: 7 },
  { department: 'HR', total: 25, used: 18, remaining: 7 },
  { department: 'Finance', total: 30, used: 22, remaining: 8 }
];

const CircularProgress = ({ value, max, color, label, subLabel }: { 
  value: number; 
  max: number; 
  color: string; 
  label: string;
  subLabel?: string;
}) => {
  const percentage = (value / max) * 100;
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
          {subLabel && <span className="text-xs text-gray-500">{subLabel}</span>}
        </div>
      </div>
      <p className="text-xs text-center mt-2 text-gray-600 dark:text-gray-400">{label}</p>
    </div>
  );
};

export const LeaveManagement = ({ user }: LeaveManagementProps) => {
  const [viewMode, setViewMode] = useState<"self" | "company">("self");
  const [activeSubTab, setActiveSubTab] = useState("dashboard");
  const [calendarView, setCalendarView] = useState<"month" | "year" | "list">("month");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const canViewCompany = user.role === 'company_admin' || user.role === 'hr_admin';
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
      {/* Header with View Toggle */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Leave Management Dashboard</h2>
          <p className="text-gray-600">Comprehensive leave analytics and management</p>
        </div>
        
        {canViewCompany && (
          <div className="flex items-center space-x-2">
            <Label htmlFor="view-mode">View:</Label>
            <Select value={viewMode} onValueChange={(value: "self" | "company") => setViewMode(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="self">Self</SelectItem>
                <SelectItem value="company">Company</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Circular Metrics Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <CircularProgress 
            value={18} 
            max={25} 
            color="#3b82f6" 
            label="Leave Balance"
            subLabel="days"
          />
          <div className="flex items-center justify-center mt-2">
            <TrendingUp className="w-3 h-3 text-green-500 mr-1" />
            <span className="text-xs text-green-600">+2 from last month</span>
          </div>
        </Card>

        <Card className="p-6">
          <CircularProgress 
            value={12} 
            max={15} 
            color="#22c55e" 
            label="Approved This Month"
            subLabel="requests"
          />
          <div className="flex items-center justify-center mt-2">
            <span className="text-xs text-gray-600">80% approval rate</span>
          </div>
        </Card>

        <Card className="p-6">
          <CircularProgress 
            value={3} 
            max={10} 
            color="#eab308" 
            label="Pending Approval"
            subLabel="requests"
          />
          <div className="flex items-center justify-center mt-2">
            <Clock className="w-3 h-3 text-yellow-500 mr-1" />
            <span className="text-xs text-yellow-600">Avg 2 days</span>
          </div>
        </Card>

        <Card className="p-6">
          <CircularProgress 
            value={85} 
            max={100} 
            color="#8b5cf6" 
            label="Team Utilization"
            subLabel="%"
          />
          <div className="flex items-center justify-center mt-2">
            <TrendingDown className="w-3 h-3 text-red-500 mr-1" />
            <span className="text-xs text-red-600">-5% this week</span>
          </div>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Leave Type Distribution - Donut Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <PieChart className="w-5 h-5 text-blue-600" />
              <span>Leave Type Distribution</span>
            </CardTitle>
            <CardDescription>Breakdown of leave requests by type</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                annual: { label: "Annual", color: "#3b82f6" },
                sick: { label: "Sick", color: "#ef4444" },
                personal: { label: "Personal", color: "#f59e0b" },
                maternity: { label: "Maternity", color: "#8b5cf6" },
                emergency: { label: "Emergency", color: "#06b6d4" }
              }}
              className="h-64"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={leaveTypeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {leaveTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Monthly Trend - Line Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <span>Monthly Leave Trends</span>
            </CardTitle>
            <CardDescription>Leave request patterns over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                requests: { label: "Requests", color: "#3b82f6" },
                approved: { label: "Approved", color: "#22c55e" },
                rejected: { label: "Rejected", color: "#ef4444" }
              }}
              className="h-64"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="requests" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="approved" stroke="#22c55e" strokeWidth={2} />
                  <Line type="monotone" dataKey="rejected" stroke="#ef4444" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Department Analytics - Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-purple-600" />
            <span>Department Leave Analytics</span>
          </CardTitle>
          <CardDescription>Leave utilization across departments</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              total: { label: "Total Allocation", color: "#e5e7eb" },
              used: { label: "Used", color: "#3b82f6" },
              remaining: { label: "Remaining", color: "#22c55e" }
            }}
            className="h-80"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentLeaveData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="total" fill="#e5e7eb" />
                <Bar dataKey="used" fill="#3b82f6" />
                <Bar dataKey="remaining" fill="#22c55e" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Department Progress Bars */}
      <Card>
        <CardHeader>
          <CardTitle>Department Leave Utilization</CardTitle>
          <CardDescription>Visual progress of leave usage by department</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {departmentLeaveData.map((dept, index) => {
              const utilizationPercent = (dept.used / dept.total) * 100;
              return (
                <div key={index}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">{dept.department}</span>
                    <span className="text-sm text-gray-600">
                      {dept.used}/{dept.total} days ({utilizationPercent.toFixed(0)}%)
                    </span>
                  </div>
                  <Progress value={utilizationPercent} className="h-3" />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Leave Management Tabs */}
      <Card>
        <CardHeader>
          <Tabs value={activeSubTab} onValueChange={setActiveSubTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="dashboard">Overview</TabsTrigger>
              <TabsTrigger value="administration">Administration</TabsTrigger>
              <TabsTrigger value="configuration">Configuration</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>

        <CardContent>
          <Tabs value={activeSubTab} onValueChange={setActiveSubTab}>
            <TabsContent value="dashboard" className="mt-0">
              <div className="space-y-6">
                {/* Recent Leave Requests */}
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">Recent Leave Requests</h3>
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      View All
                    </Button>
                  </div>
                  
                  <div className="space-y-3">
                    {mockLeaves.slice(0, 3).map((leave) => (
                      <div key={leave.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                            {leave.employee.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <p className="font-medium">{leave.employee}</p>
                            <p className="text-sm text-gray-600">{leave.type} Leave • {leave.days} days</p>
                            <p className="text-xs text-gray-500">{leave.startDate} to {leave.endDate}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusColor(leave.status)}>
                            {getStatusIcon(leave.status)}
                            <span className="ml-1 capitalize">{leave.status}</span>
                          </Badge>
                          {canAmendLeaves && (
                            <Button variant="ghost" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="administration" className="mt-0">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Leave Administration</h3>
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

                <div className="border rounded-lg">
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
                      <div key={leave.id} className="p-4 grid grid-cols-6 gap-4 items-center">
                        <div>{leave.employee}</div>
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
                </div>
              </div>
            </TabsContent>

            <TabsContent value="configuration" className="mt-0">
              <div className="space-y-6">
                <h3 className="text-lg font-semibold">Leave Configuration</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Leave Types</CardTitle>
                      <CardDescription>Configure available leave types</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span>Annual Leave</span>
                          <Badge variant="secondary">21 days</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Sick Leave</span>
                          <Badge variant="secondary">14 days</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Personal Leave</span>
                          <Badge variant="secondary">5 days</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Approval Workflow</CardTitle>
                      <CardDescription>Configure approval processes</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span>Direct Manager</span>
                          <Badge variant="outline">Required</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>HR Review</span>
                          <Badge variant="outline">Optional</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Auto-approve &lt; 3 days</span>
                          <Badge variant="outline">Enabled</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="reports" className="mt-0">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Reports Generation</h3>
                  <Button>
                    <Download className="w-4 h-4 mr-2" />
                    Export Report
                  </Button>
                </div>

                {/* Report Filters */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Report Filters</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="employee-filter">Employees</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select employees" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Employees</SelectItem>
                            <SelectItem value="department">By Department</SelectItem>
                            <SelectItem value="individual">Individual</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label htmlFor="date-from">Date From</Label>
                        <Input type="date" />
                      </div>
                      
                      <div>
                        <Label htmlFor="date-to">Date To</Label>
                        <Input type="date" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Sample Report Data */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center">
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Leave Statistics
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">45</div>
                        <div className="text-sm text-gray-600">Total Requests</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">87%</div>
                        <div className="text-sm text-gray-600">Approval Rate</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">8.5</div>
                        <div className="text-sm text-gray-600">Avg Days/Request</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Calendar Overview */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Leave Calendar Overview</CardTitle>
            <div className="flex space-x-2">
              <Select value={calendarView} onValueChange={(value: "month" | "year" | "list") => setCalendarView(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="month">Monthly</SelectItem>
                  <SelectItem value="year">Yearly</SelectItem>
                  <SelectItem value="list">List View</SelectItem>
                </SelectContent>
              </Select>
              {canAmendLeaves && (
                <Button variant="outline" size="sm">
                  <Edit className="w-4 h-4 mr-2" />
                  Amend Leave
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {calendarView === "month" && (
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-md border w-full"
            />
          )}
          
          {calendarView === "list" && (
            <div className="space-y-2">
              {mockLeaves.map((leave) => (
                <div key={leave.id} className="flex items-center justify-between p-3 border rounded">
                  <div>
                    <span className="font-medium">{leave.employee}</span>
                    <span className="text-gray-600 ml-2">• {leave.type} Leave</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {leave.startDate} - {leave.endDate}
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {calendarView === "year" && (
            <div className="text-center py-8 text-gray-500">
              <CalendarIcon className="w-12 h-12 mx-auto mb-2" />
              <p>Year view coming soon...</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
