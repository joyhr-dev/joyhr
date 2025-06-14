import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Users, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle,
  TrendingUp,
  Activity
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer, ProgressBar } from "recharts";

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

      {/* Charts Section */}
      <div className="grid md:grid-cols-2 gap-6">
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
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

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
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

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
