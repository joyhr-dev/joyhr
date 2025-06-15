
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";

interface AttendanceStatsData {
  present: number;
  absent: number;
  late: number;
  onBreak: number;
}

interface CurrentStatusOverviewProps {
  attendanceStats: AttendanceStatsData;
}

export const CurrentStatusOverview = ({ attendanceStats }: CurrentStatusOverviewProps) => {
  return (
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
  );
};
