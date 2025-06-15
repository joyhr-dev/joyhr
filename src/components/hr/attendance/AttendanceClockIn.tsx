
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Clock, 
  MapPin, 
  Fingerprint, 
  CheckCircle,
  AlertCircle,
  Activity,
  Coffee,
  LogOut,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Company } from "@/types/company";
import { useAttendanceState } from "@/hooks/useAttendanceState";
import { Skeleton } from "@/components/ui/skeleton";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface AttendanceClockInProps {
  user: User;
  currentCompany: Company;
}

export const AttendanceClockIn = ({ user, currentCompany }: AttendanceClockInProps) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { toast } = useToast();

  const {
    isLoading,
    isSubmitting,
    currentRecord,
    locationName,
    isLocationAllowed,
    handleClockIn,
    handleClockOut,
    handleBreakToggle,
    attendanceSettings,
  } = useAttendanceState(user, currentCompany);

  const [workActivity, setWorkActivity] = useState("General Work");
  
  const isCheckedIn = !!currentRecord;
  const isOnBreak = !!(currentRecord?.break_start_time && !currentRecord.break_end_time);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activities = [
    "General Work",
    "Meeting",
    "Project Development", 
    "Client Call",
    "Administrative Tasks",
    "Training"
  ];

  const onClockIn = () => {
    handleClockIn(workActivity);
  };

  const onBreakToggle = () => {
    if (!attendanceSettings?.breakTimeTracking) {
      toast({
        title: "Feature Disabled",
        description: "Break time tracking is not enabled in your company's settings.",
        variant: "default"
      });
      return;
    }
    handleBreakToggle();
  };

  const handleActivityChange = (activity: string) => {
    setWorkActivity(activity);
    toast({
      title: "Activity Selected",
      description: `Your next clock-in will be for: ${activity}`
    });
  };

  const getWorkDuration = () => {
    if (!currentRecord?.clock_in_time) return "00:00:00";
    
    const clockInTime = new Date(currentRecord.clock_in_time);
    const diff = currentTime.getTime() - clockInTime.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Current Status</span>
            </span>
            <Badge variant={isCheckedIn ? "default" : "secondary"}>
              {isCheckedIn ? (isOnBreak ? "On Break" : "Working") : "Not Checked In"}
            </Badge>
          </CardTitle>
          <CardDescription>
            {currentTime.toLocaleDateString()} - {currentTime.toLocaleTimeString()}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-lg">
                <Clock className="w-8 h-8 mx-auto mb-2 text-blue-600 dark:text-blue-400" />
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {getWorkDuration()}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {isCheckedIn ? "Hours Worked Today" : "Not Working"}
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-green-600 dark:text-green-400" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Location:</span>
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{locationName}</span>
                {attendanceSettings?.geofencingEnabled && (
                    isLocationAllowed ? (
                      <CheckCircle className="w-4 h-4 text-green-500" title="Location is authorized" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-500" title="Location is not authorized" />
                    )
                )}
              </div>
              
              {isCheckedIn && (
                <div className="flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Activity:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{currentRecord?.activity_type}</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Fingerprint className="w-5 h-5 text-green-600 dark:text-green-400" />
            <span>Attendance Actions</span>
          </CardTitle>
          <CardDescription>{attendanceSettings?.biometricEnabled ? "Biometric authentication may be required" : "Clock in, clock out, or take a break"}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {!isCheckedIn ? (
              <Button 
                onClick={onClockIn}
                disabled={isSubmitting || (attendanceSettings?.geofencingEnabled && !isLocationAllowed)}
                className="h-16 bg-green-600 hover:bg-green-700 col-span-1 md:col-span-3"
              >
                {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <div className="text-center"><Clock className="w-6 h-6 mx-auto mb-1" /><div>Clock In</div></div>}
              </Button>
            ) : (
              <>
                <Button 
                  onClick={onBreakToggle}
                  variant={isOnBreak ? "default" : "outline"}
                  className="h-16"
                  disabled={isSubmitting || !attendanceSettings?.breakTimeTracking}
                >
                  {isSubmitting && !isOnBreak ? <Loader2 className="w-6 h-6 animate-spin" /> : <div className="text-center"><Coffee className="w-6 h-6 mx-auto mb-1" /><div>{isOnBreak ? "End Break" : "Start Break"}</div></div>}
                </Button>
                
                <Button 
                  onClick={handleClockOut}
                  variant="destructive"
                  className="h-16"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <div className="text-center"><LogOut className="w-6 h-6 mx-auto mb-1" /><div>Clock Out</div></div>}
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {!isCheckedIn && (
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <span>Select Activity for Clock-In</span>
            </CardTitle>
            <CardDescription>Choose your activity before clocking in.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {activities.map((activity) => (
                <Button
                  key={activity}
                  variant={workActivity === activity ? "default" : "outline"}
                  onClick={() => handleActivityChange(activity)}
                  className="h-12"
                >
                  {activity}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
