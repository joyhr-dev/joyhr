
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle,
  TrendingUp,
  TrendingDown,
  Activity,
  BarChart3
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, AreaChart, Area, BarChart, Bar } from "recharts";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface DashboardProps {
  user: User;
}

const CircularProgress = ({ value, max, color, label }: { value: number; max: number; color: string; label: string }) => {
  const percentage = (value / max) * 100;
  const circumference = 2 * Math.PI * 40;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative w-24 h-24 mx-auto">
      <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="40"
          stroke="currentColor"
          strokeWidth="8"
          fill="transparent"
          className="text-gray-200 dark:text-gray-700"
        />
        <circle
          cx="50"
          cy="50"
          r="40"
          stroke={color}
          strokeWidth="8"
          fill="transparent"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-300 ease-in-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-gray-900 dark:text-gray-100">{value}</span>
        <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
      </div>
    </div>
  );
};

export const Dashboard = ({ user }: DashboardProps) => {
  const { t } = useLanguage();

  const leaveData = [
    { name: 'Pending', value: 3, color: '#eab308' },
    { name: 'Approved', value: 12, color: '#22c55e' },
    { name: 'Rejected', value: 2, color: '#ef4444' },
    { name: 'Available', value: 18, color: '#3b82f6' }
  ];

  const departmentData = [
    { name: 'Engineering', value: 8, color: '#8b5cf6' },
    { name: 'HR', value: 4, color: '#06b6d4' },
    { name: 'Marketing', value: 6, color: '#f59e0b' },
    { name: 'Finance', value: 6, color: '#ef4444' }
  ];

  // New chart data for enhanced visualization
  const weeklyAttendanceData = [
    { day: 'Mon', present: 22, absent: 2, late: 1 },
    { day: 'Tue', present: 24, absent: 1, late: 0 },
    { day: 'Wed', present: 23, absent: 1, late: 1 },
    { day: 'Thu', present: 24, absent: 1, late: 0 },
    { day: 'Fri', present: 21, absent: 3, late: 1 },
  ];

  const monthlyMetricsData = [
    { month: 'Jan', productivity: 85, satisfaction: 78, retention: 92 },
    { month: 'Feb', productivity: 87, satisfaction: 82, retention: 94 },
    { month: 'Mar', productivity: 89, satisfaction: 85, retention: 91 },
    { month: 'Apr', productivity: 92, satisfaction: 88, retention: 96 },
    { month: 'May', productivity: 88, satisfaction: 86, retention: 93 },
    { month: 'Jun', productivity: 91, satisfaction: 89, retention: 95 }
  ];

  const payrollDistributionData = [
    { range: '< 3k', count: 4, color: '#ef4444' },
    { range: '3k-5k', count: 8, color: '#f59e0b' },
    { range: '5k-8k', count: 10, color: '#22c55e' },
    { range: '8k+', count: 6, color: '#3b82f6' }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-800 dark:to-indigo-800 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">{t('dashboard.title')}</h2>
        <p className="text-blue-100">{t('dashboard.welcome')}, {user.name}!</p>
      </div>

      {/* Circular Progress Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.pending.leaves')}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <CircularProgress value={3} max={20} color="#eab308" label="pending" />
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2 flex items-center justify-center">
              <TrendingUp className="w-3 h-3 mr-1" />
              +2 {t('dashboard.from.last.week')}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.approved.leaves')}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <CircularProgress value={12} max={20} color="#22c55e" label="approved" />
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
              {t('dashboard.this.month')}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.team.members')}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <CircularProgress value={24} max={30} color="#3b82f6" label="active" />
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
              {t('dashboard.active.employees')}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.leave.balance')}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <CircularProgress value={18} max={25} color="#8b5cf6" label="days left" />
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
              {t('dashboard.days.remaining')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Charts Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Leave Status - Donut Chart */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Leave Status Distribution</span>
            </CardTitle>
            <CardDescription>Overview of leave requests by status</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                pending: { label: "Pending", color: "#eab308" },
                approved: { label: "Approved", color: "#22c55e" },
                rejected: { label: "Rejected", color: "#ef4444" },
                available: { label: "Available", color: "#3b82f6" }
              }}
              className="h-64"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={leaveData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {leaveData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Weekly Attendance - Stacked Bar Chart */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-green-600 dark:text-green-400" />
              <span>Weekly Attendance</span>
            </CardTitle>
            <CardDescription>Daily attendance breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                present: { label: "Present", color: "#22c55e" },
                absent: { label: "Absent", color: "#ef4444" },
                late: { label: "Late", color: "#eab308" }
              }}
              className="h-64"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyAttendanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar dataKey="present" stackId="a" fill="#22c55e" />
                  <Bar dataKey="late" stackId="a" fill="#eab308" />
                  <Bar dataKey="absent" stackId="a" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Department Distribution - Regular Pie Chart */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <span>Department Distribution</span>
            </CardTitle>
            <CardDescription>Employee count by department</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                engineering: { label: "Engineering", color: "#8b5cf6" },
                hr: { label: "HR", color: "#06b6d4" },
                marketing: { label: "Marketing", color: "#f59e0b" },
                finance: { label: "Finance", color: "#ef4444" }
              }}
              className="h-64"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departmentData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                  >
                    {departmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Monthly Metrics - Area Chart */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Monthly Performance Metrics</span>
            </CardTitle>
            <CardDescription>Productivity, satisfaction, and retention trends</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                productivity: { label: "Productivity", color: "#3b82f6" },
                satisfaction: { label: "Satisfaction", color: "#22c55e" },
                retention: { label: "Retention", color: "#8b5cf6" }
              }}
              className="h-64"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyMetricsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Area type="monotone" dataKey="productivity" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="satisfaction" stackId="2" stroke="#22c55e" fill="#22c55e" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="retention" stackId="3" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Payroll Distribution - Horizontal Progress */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-green-600 dark:text-green-400" />
            <span>Payroll Distribution by Salary Range</span>
          </CardTitle>
          <CardDescription>Employee distribution across salary brackets</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {payrollDistributionData.map((range, index) => {
              const total = payrollDistributionData.reduce((sum, item) => sum + item.count, 0);
              const percentage = (range.count / total) * 100;
              return (
                <div key={index}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">{range.range}</span>
                    <span className="text-sm text-gray-600">
                      {range.count} employees ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <Progress value={percentage} className="h-3" style={{
                    ['--progress-background' as any]: range.color
                  }} />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>{t('dashboard.recent.activity')}</span>
          </CardTitle>
          <CardDescription>{t('dashboard.latest.updates')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {t('dashboard.leave.approved')}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Sarah Johnson's annual leave for next week
                </p>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                2 {t('dashboard.hours.ago')}
              </span>
            </div>
            <div className="flex items-center space-x-4 p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-500" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {t('dashboard.new.request')}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Mike Chen submitted sick leave request
                </p>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                4 {t('dashboard.hours.ago')}
              </span>
            </div>
            <div className="flex items-center space-x-4 p-3 bg-red-50 dark:bg-red-950 rounded-lg">
              <XCircle className="w-5 h-5 text-red-500" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {t('dashboard.leave.declined')}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Insufficient leave balance
                </p>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                1 {t('dashboard.day.ago')}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
