
import { CircularProgress } from "@/components/hr/attendance/CircularProgress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar } from "recharts";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  PieChart as PieChartIcon, 
  BarChart3,
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Eye,
  Edit
} from "lucide-react";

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

// Mock leave data
const mockLeaves = [
  { id: "1", employee: "John Doe", type: "Annual", startDate: "2024-06-20", endDate: "2024-06-24", days: 5, status: "approved", reason: "Family vacation" },
  { id: "2", employee: "Jane Smith", type: "Sick", startDate: "2024-06-18", endDate: "2024-06-18", days: 1, status: "pending", reason: "Medical appointment" },
  { id: "3", employee: "Mike Chen", type: "Annual", startDate: "2024-06-25", endDate: "2024-06-30", days: 6, status: "rejected", reason: "Holiday trip" },
];

export const LeaveDashboard = ({ user }: LeaveDashboardProps) => {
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
              <PieChartIcon className="w-5 h-5 text-blue-600" />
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
              <PieChart width={400} height={250}>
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
              <LineChart width={400} height={250} data={monthlyTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="requests" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="approved" stroke="#22c55e" strokeWidth={2} />
                <Line type="monotone" dataKey="rejected" stroke="#ef4444" strokeWidth={2} />
              </LineChart>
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
            <BarChart width={800} height={300} data={departmentLeaveData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="department" />
              <YAxis />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="total" fill="#e5e7eb" />
              <Bar dataKey="used" fill="#3b82f6" />
              <Bar dataKey="remaining" fill="#22c55e" />
            </BarChart>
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

      {/* Recent Leave Requests */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Recent Leave Requests</CardTitle>
            <Button variant="outline" size="sm">
              <Eye className="w-4 h-4 mr-2" />
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockLeaves.map((leave) => (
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
        </CardContent>
      </Card>
    </div>
  );
};
