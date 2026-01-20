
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
  BarChart3,
  AlertCircle,
  Inbox
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, AreaChart, Area, BarChart, Bar } from "recharts";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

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

const NoDataState = ({ title, description, icon: Icon }: { title: string; description: string; icon: any }) => (
  <div className="flex flex-col items-center justify-center h-64 text-center">
    <Icon className="w-12 h-12 text-gray-400 mb-4" />
    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">{title}</h3>
    <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
  </div>
);

export const Dashboard = ({ user }: DashboardProps) => {
  const { t } = useLanguage();
  const [dashboardData, setDashboardData] = useState({
    pendingLeaves: 0,
    approvedLeaves: 0,
    teamMembers: 0,
    leaveBalance: 0,
    leaveData: [],
    departmentData: [],
    weeklyAttendanceData: [],
    monthlyMetricsData: [],
    payrollDistributionData: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch real data from database
        const { data: leaveRequests, error: leaveError } = await supabase
          .from('leave_requests')
          .select('*');

        const { data: employees, error: employeesError } = await supabase
          .from('employees')
          .select('*');

        if (leaveError) console.error('Error fetching leave data:', leaveError);
        if (employeesError) console.error('Error fetching employees:', employeesError);

        // Process real data
        const pendingLeaves = leaveRequests?.filter(lr => lr.status === 'pending').length || 0;
        const approvedLeaves = leaveRequests?.filter(lr => lr.status === 'approved').length || 0;
        const teamMembers = employees?.length || 0;
        const leaveBalance = 25; // This would be calculated based on user's leave policy

        setDashboardData({
          pendingLeaves,
          approvedLeaves,
          teamMembers,
          leaveBalance,
          leaveData: [],
          departmentData: [],
          weeklyAttendanceData: [],
          monthlyMetricsData: [],
          payrollDistributionData: []
        });

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-800 dark:to-indigo-800 rounded-lg p-6 text-white">
          <h2 className="text-2xl font-bold mb-2">{t('dashboard.title')}</h2>
          <p className="text-blue-100">{t('dashboard.welcome')}, {user.name}!</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="text-center pb-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 mx-auto"></div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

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
            <CircularProgress value={dashboardData.pendingLeaves} max={20} color="#eab308" label="pending" />
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
              {dashboardData.pendingLeaves > 0 ? `${dashboardData.pendingLeaves} requests` : 'No pending requests'}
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
            <CircularProgress value={dashboardData.approvedLeaves} max={20} color="#22c55e" label="approved" />
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
              {dashboardData.approvedLeaves > 0 ? `${dashboardData.approvedLeaves} approved` : 'No approved leaves'}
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
            <CircularProgress value={dashboardData.teamMembers} max={Math.max(dashboardData.teamMembers, 10)} color="#3b82f6" label="active" />
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
              {dashboardData.teamMembers > 0 ? `${dashboardData.teamMembers} employees` : 'No employees'}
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
            <CircularProgress value={dashboardData.leaveBalance} max={25} color="#8b5cf6" label="days left" />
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
            {dashboardData.leaveData.length > 0 ? (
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
                      data={dashboardData.leaveData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {dashboardData.leaveData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                                         <ChartTooltip content={<ChartTooltipContent />} />
                     <ChartLegend content={<ChartLegendContent />} />
                   </PieChart>
                 </ResponsiveContainer>
               </ChartContainer>
             ) : (
               <NoDataState 
                 title="No Leave Data" 
                 description="No leave requests found. Create some leave requests to see the distribution."
                 icon={Inbox}
               />
             )}
          </CardContent>
        </Card>

        {/* Department Distribution */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-green-600 dark:text-green-400" />
              <span>Department Distribution</span>
            </CardTitle>
            <CardDescription>Employee count by department</CardDescription>
          </CardHeader>
          <CardContent>
            {dashboardData.departmentData.length > 0 ? (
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
                      data={dashboardData.departmentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {dashboardData.departmentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                                         <ChartTooltip content={<ChartTooltipContent />} />
                     <ChartLegend content={<ChartLegendContent />} />
                   </PieChart>
                 </ResponsiveContainer>
               </ChartContainer>
             ) : (
               <NoDataState 
                 title="No Department Data" 
                 description="No employees found. Add employees to see department distribution."
                 icon={Users}
               />
             )}
          </CardContent>
        </Card>
      </div>

      {/* Additional Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Weekly Attendance */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <span>Weekly Attendance</span>
            </CardTitle>
            <CardDescription>Attendance trends for the current week</CardDescription>
          </CardHeader>
          <CardContent>
            {dashboardData.weeklyAttendanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dashboardData.weeklyAttendanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <ChartTooltip />
                  <Bar dataKey="present" fill="#22c55e" name="Present" />
                  <Bar dataKey="absent" fill="#ef4444" name="Absent" />
                  <Bar dataKey="late" fill="#f59e0b" name="Late" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <NoDataState 
                title="No Attendance Data" 
                description="No attendance records found. Attendance data will appear here once employees start clocking in."
                icon={Clock}
              />
            )}
          </CardContent>
        </Card>

        {/* Monthly Metrics */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Monthly Metrics</span>
            </CardTitle>
            <CardDescription>Productivity and satisfaction trends</CardDescription>
          </CardHeader>
          <CardContent>
            {dashboardData.monthlyMetricsData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dashboardData.monthlyMetricsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip />
                  <Line type="monotone" dataKey="productivity" stroke="#3b82f6" name="Productivity" />
                  <Line type="monotone" dataKey="satisfaction" stroke="#22c55e" name="Satisfaction" />
                  <Line type="monotone" dataKey="retention" stroke="#8b5cf6" name="Retention" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <NoDataState 
                title="No Metrics Data" 
                description="No metrics data available. Metrics will be calculated as the system collects more data."
                icon={BarChart3}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
