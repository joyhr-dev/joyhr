
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { 
  Clock, 
  MapPin, 
  Activity,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import { AttendanceRecord } from "@/types/attendance";

interface AttendanceStatusCardProps {
  currentTime: Date;
  isCheckedIn: boolean;
  isOnBreak: boolean;
  currentRecord: AttendanceRecord | null;
  locationName: string;
  isLocationAllowed: boolean;
  geofencingEnabled?: boolean;
  workDuration: string;
  onActivityChange: () => void;
}

export const AttendanceStatusCard = ({
  currentTime,
  isCheckedIn,
  isOnBreak,
  currentRecord,
  locationName,
  isLocationAllowed,
  geofencingEnabled,
  workDuration,
  onActivityChange,
}: AttendanceStatusCardProps) => {
  return (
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
                {workDuration}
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
              {geofencingEnabled && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="flex items-center">
                      {isLocationAllowed ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-500" />
                      )}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{isLocationAllowed ? "Location is authorized" : "Location is not authorized"}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
            
            {isCheckedIn && (
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Activity:</span>
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{currentRecord?.activity_type}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onActivityChange}
                  className="h-6 px-2 text-xs"
                >
                  <RefreshCw className="w-3 h-3 mr-1" />
                  Change
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
