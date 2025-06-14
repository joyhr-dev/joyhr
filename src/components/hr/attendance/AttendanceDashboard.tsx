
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

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Present Today
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{attendanceStats.present}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              +5 from yesterday
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-red-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Absent Today
            </CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{attendanceStats.absent}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              -2 from yesterday
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-yellow-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Late Arrivals
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{attendanceStats.late}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Same as yesterday
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              On Break
            </CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{attendanceStats.onBreak}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              +3 from last hour
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Locations Map */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Office Locations</span>
            </CardTitle>
            <CardDescription>Employee distribution across locations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {locations.map((location) => (
                <div 
                  key={location.id}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedLocation === location.name 
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950' 
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                  onClick={() => setSelectedLocation(location.name)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100">{location.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{location.address}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-900 dark:text-gray-100">{location.employees}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">employees</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Placeholder for actual map integration */}
            <div className="mt-4 h-48 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <MapPin className="w-8 h-8 mx-auto mb-2" />
                <p>Interactive Map</p>
                <p className="text-sm">Location tracking and geofencing visualization</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-green-600 dark:text-green-400" />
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

      {/* Current Status */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <span>Current Status Overview</span>
          </CardTitle>
          <CardDescription>Real-time attendance status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 dark:bg-green-950 rounded-lg">
              <div className="text-2xl font-bold text-green-700 dark:text-green-300">
                {attendanceStats.present}
              </div>
              <div className="text-sm text-green-600 dark:text-green-400">Currently Working</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
              <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">
                {attendanceStats.onBreak}
              </div>
              <div className="text-sm text-yellow-600 dark:text-yellow-400">On Break</div>
            </div>
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                {attendanceStats.present + attendanceStats.onBreak}
              </div>
              <div className="text-sm text-blue-600 dark:text-blue-400">Total Present</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
