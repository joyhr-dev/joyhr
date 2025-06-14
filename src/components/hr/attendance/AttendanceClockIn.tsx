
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
  LogOut
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
}

export const AttendanceClockIn = ({ user }: AttendanceClockInProps) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationName, setLocationName] = useState("Unknown Location");
  const [workActivity, setWorkActivity] = useState("General Work");
  const [clockInTime, setClockInTime] = useState<Date | null>(null);
  const { toast } = useToast();

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          // Mock location name based on coordinates
          setLocationName("Main Office - Floor 3");
        },
        (error) => {
          console.error("Error getting location:", error);
          setLocationName("Location unavailable");
        }
      );
    }
  }, []);

  const activities = [
    "General Work",
    "Meeting",
    "Project Development", 
    "Client Call",
    "Administrative Tasks",
    "Training"
  ];

  const allowedLocations = [
    { name: "Main Office - Floor 3", radius: 50 },
    { name: "Branch Office", radius: 50 },
    { name: "Client Site A", radius: 100 }
  ];

  const isLocationAllowed = () => {
    // Mock geofencing check
    return allowedLocations.some(loc => loc.name === locationName);
  };

  const handleBiometricAuth = async () => {
    // Mock biometric authentication
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(Math.random() > 0.1); // 90% success rate
      }, 2000);
    });
  };

  const handleClockIn = async () => {
    if (!isLocationAllowed()) {
      toast({
        title: "Location Not Allowed",
        description: "You are not in an authorized location for clock-in.",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Authenticating",
      description: "Please provide biometric authentication..."
    });

    const authSuccess = await handleBiometricAuth();
    
    if (authSuccess) {
      setIsCheckedIn(true);
      setClockInTime(new Date());
      toast({
        title: "Clock In Successful",
        description: `Welcome! You clocked in at ${currentTime.toLocaleTimeString()}`
      });
    } else {
      toast({
        title: "Authentication Failed",
        description: "Biometric authentication failed. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleClockOut = async () => {
    const authSuccess = await handleBiometricAuth();
    
    if (authSuccess) {
      setIsCheckedIn(false);
      setIsOnBreak(false);
      setClockInTime(null);
      toast({
        title: "Clock Out Successful",
        description: `You clocked out at ${currentTime.toLocaleTimeString()}`
      });
    } else {
      toast({
        title: "Authentication Failed",
        description: "Biometric authentication failed. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleBreakToggle = () => {
    setIsOnBreak(!isOnBreak);
    toast({
      title: isOnBreak ? "Break Ended" : "Break Started",
      description: `Break ${isOnBreak ? 'ended' : 'started'} at ${currentTime.toLocaleTimeString()}`
    });
  };

  const handleActivityChange = (activity: string) => {
    setWorkActivity(activity);
    toast({
      title: "Activity Updated",
      description: `Current activity changed to: ${activity}`
    });
  };

  const getWorkDuration = () => {
    if (!clockInTime) return "00:00:00";
    
    const diff = currentTime.getTime() - clockInTime.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Current Status */}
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
                {isLocationAllowed() ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-500" />
                )}
              </div>
              
              {isCheckedIn && (
                <div className="flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Activity:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{workActivity}</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Clock In/Out Actions */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Fingerprint className="w-5 h-5 text-green-600 dark:text-green-400" />
            <span>Attendance Actions</span>
          </CardTitle>
          <CardDescription>Use biometric authentication for secure clock in/out</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {!isCheckedIn ? (
              <Button 
                onClick={handleClockIn}
                disabled={!isLocationAllowed()}
                className="h-16 bg-green-600 hover:bg-green-700"
              >
                <div className="text-center">
                  <Clock className="w-6 h-6 mx-auto mb-1" />
                  <div>Clock In</div>
                </div>
              </Button>
            ) : (
              <>
                <Button 
                  onClick={handleBreakToggle}
                  variant={isOnBreak ? "default" : "outline"}
                  className="h-16"
                >
                  <div className="text-center">
                    <Coffee className="w-6 h-6 mx-auto mb-1" />
                    <div>{isOnBreak ? "End Break" : "Start Break"}</div>
                  </div>
                </Button>
                
                <Button 
                  onClick={handleClockOut}
                  variant="destructive"
                  className="h-16"
                >
                  <div className="text-center">
                    <LogOut className="w-6 h-6 mx-auto mb-1" />
                    <div>Clock Out</div>
                  </div>
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Activity Selection */}
      {isCheckedIn && (
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <span>Current Activity</span>
            </CardTitle>
            <CardDescription>Select your current work activity</CardDescription>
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

      {/* Today's Summary */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle>Today's Summary</CardTitle>
          <CardDescription>Your attendance summary for today</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 dark:bg-green-950 rounded-lg">
              <div className="text-lg font-bold text-green-700 dark:text-green-300">
                {clockInTime ? clockInTime.toLocaleTimeString() : "--:--"}
              </div>
              <div className="text-sm text-green-600 dark:text-green-400">Clock In</div>
            </div>
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <div className="text-lg font-bold text-blue-700 dark:text-blue-300">
                {getWorkDuration()}
              </div>
              <div className="text-sm text-blue-600 dark:text-blue-400">Hours Worked</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
              <div className="text-lg font-bold text-yellow-700 dark:text-yellow-300">
                00:30:00
              </div>
              <div className="text-sm text-yellow-600 dark:text-yellow-400">Break Time</div>
            </div>
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
              <div className="text-lg font-bold text-purple-700 dark:text-purple-300">
                {workActivity}
              </div>
              <div className="text-sm text-purple-600 dark:text-purple-400">Current Activity</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
