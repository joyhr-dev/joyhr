
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Clock, 
  MapPin, 
  Users, 
  Calendar,
  CheckCircle,
  AlertCircle,
  XCircle,
  Activity
} from "lucide-react";
import { useState } from "react";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface AttendanceDashboardProps {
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

export const AttendanceDashboard = ({ user }: AttendanceDashboardProps) => {
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);

  // Mock data for demonstration
  const attendanceStats = {
    present: 45,
    absent: 3,
    late: 7,
    onBreak: 12
  };

  const recentActivity = [
    { id: 1, employee: "John Doe", action: "Clock In", time: "09:00 AM", location: "Main Office" },
    { id: 2, employee: "Jane Smith", action: "Break Start", time: "10:30 AM", location: "Main Office" },
    { id: 3, employee: "Mike Chen", action: "Clock In", time: "09:15 AM", location: "Branch Office" },
    { id: 4, employee: "Sarah Wilson", action: "Clock Out", time: "05:30 PM", location: "Main Office" },
  ];

  const locations = [
    { id: 1, name: "Main Office", address: "123 Business St", employees: 32, status: "active" },
    { id: 2, name: "Branch Office", address: "456 Commerce Ave", employees: 15, status: "active" },
    { id: 3, name: "Remote Work", address: "Various Locations", employees: 8, status: "active" },
  ];

  const attendanceData = [
    { name: 'Present', value: attendanceStats.present, color: '#22c55e' },
    { name: 'Absent', value: attendanceStats.absent, color: '#ef4444' },
    { name: 'Late', value: attendanceStats.late, color: '#eab308' },
    { name: 'On Break', value: attendanceStats.onBreak, color: '#3b82f6' }
  ];

  const locationData = [
    { name: 'Main Office', value: 32, color: '#8b5cf6' },
    { name: 'Branch Office', value: 15, color: '#06b6d4' },
    { name: 'Remote Work', value: 8, color: '#f59e0b' }
  ];

  return (
    <div className="space-y-6">
      {/* Circular Progress Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Present Today
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <CircularProgress value={attendanceStats.present} max={60} color="#22c55e" label="present" />
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
              +5 from yesterday
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Absent Today
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <CircularProgress value={attendanceStats.absent} max={10} color="#ef4444" label="absent" />
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
              -2 from yesterday
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Late Arrivals
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <CircularProgress value={attendanceStats.late} max={15} color="#eab308" label="late" />
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
              Same as yesterday
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              On Break
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <CircularProgress value={attendanceStats.onBreak} max={20} color="#3b82f6" label="on break" />
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
              +3 from last hour
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Distribution Chart */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-green-600 dark:text-green-400" />
              <span>Attendance Overview</span>
            </CardTitle>
            <CardDescription>Today's attendance distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                Present: { label: "Present", color: "#22c55e" },
                Absent: { label: "Absent", color: "#ef4444" },
                Late: { label: "Late", color: "#eab308" },
                "On Break": { label: "On Break", color: "#3b82f6" }
              }}
              className="h-64"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={attendanceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    nameKey="name"
                  >
                    {attendanceData.map((entry, index) => (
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

        {/* Location Distribution Chart */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Location Distribution</span>
            </CardTitle>
            <CardDescription>Employee distribution by location</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                "Main Office": { label: "Main Office", color: "#8b5cf6" },
                "Branch Office": { label: "Branch Office", color: "#06b6d4" },
                "Remote Work": { label: "Remote Work", color: "#f59e0b" }
              }}
              className="h-64"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={locationData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    nameKey="name"
                  >
                    {locationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
            
            <div className="mt-4 space-y-2">
              {locations.map((location) => (
                <div 
                  key={location.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedLocation === location.name 
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950' 
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                  onClick={() => setSelectedLocation(location.name)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-sm text-gray-900 dark:text-gray-100">{location.name}</h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{location.address}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-gray-900 dark:text-gray-100">{location.employees}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">employees</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <span>Recent Activity</span>
            </CardTitle>
            <CardDescription>Latest clock-in/out activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.action === 'Clock In' ? 'bg-green-500' :
                    activity.action === 'Clock Out' ? 'bg-red-500' :
                    'bg-yellow-500'
                  }`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {activity.employee}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {activity.action} at {activity.location}
                    </p>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {activity.time}
                  </span>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4">
              View All Activities
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Current Status Overview */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <span>Current Status Overview</span>
          </CardTitle>
          <CardDescription>Real-time attendance status with visual indicators</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-green-50 dark:bg-green-950 rounded-lg">
              <div className="relative w-20 h-20 mx-auto mb-2">
                <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="35" stroke="#dcfce7" strokeWidth="6" fill="transparent" />
                  <circle 
                    cx="40" 
                    cy="40" 
                    r="35" 
                    stroke="#22c55e" 
                    strokeWidth="6" 
                    fill="transparent"
                    strokeDasharray={220}
                    strokeDashoffset={66}
                    strokeLinecap="round"
                    className="transition-all duration-300 ease-in-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-bold text-green-700 dark:text-green-300">
                    {attendanceStats.present}
                  </span>
                </div>
              </div>
              <div className="text-sm text-green-600 dark:text-green-400 font-medium">Currently Working</div>
            </div>
            
            <div className="text-center p-6 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
              <div className="relative w-20 h-20 mx-auto mb-2">
                <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="35" stroke="#fef3c7" strokeWidth="6" fill="transparent" />
                  <circle 
                    cx="40" 
                    cy="40" 
                    r="35" 
                    stroke="#eab308" 
                    strokeWidth="6" 
                    fill="transparent"
                    strokeDasharray={220}
                    strokeDashoffset={132}
                    strokeLinecap="round"
                    className="transition-all duration-300 ease-in-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-bold text-yellow-700 dark:text-yellow-300">
                    {attendanceStats.onBreak}
                  </span>
                </div>
              </div>
              <div className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">On Break</div>
            </div>
            
            <div className="text-center p-6 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <div className="relative w-20 h-20 mx-auto mb-2">
                <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="35" stroke="#dbeafe" strokeWidth="6" fill="transparent" />
                  <circle 
                    cx="40" 
                    cy="40" 
                    r="35" 
                    stroke="#3b82f6" 
                    strokeWidth="6" 
                    fill="transparent"
                    strokeDasharray={220}
                    strokeDashoffset={22}
                    strokeLinecap="round"
                    className="transition-all duration-300 ease-in-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-bold text-blue-700 dark:text-blue-300">
                    {attendanceStats.present + attendanceStats.onBreak}
                  </span>
                </div>
              </div>
              <div className="text-sm text-blue-600 dark:text-blue-400 font-medium">Total Present</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
