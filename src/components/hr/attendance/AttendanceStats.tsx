
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CircularProgress } from "./CircularProgress";

interface AttendanceStatsData {
  present: number;
  absent: number;
  late: number;
  onBreak: number;
}

interface AttendanceStatsProps {
  stats: AttendanceStatsData;
}

export const AttendanceStats = ({ stats }: AttendanceStatsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Present Today
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <CircularProgress value={stats.present} max={60} color="#22c55e" label="present" />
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
          <CircularProgress value={stats.absent} max={10} color="#ef4444" label="absent" />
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
          <CircularProgress value={stats.late} max={15} color="#eab308" label="late" />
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
          <CircularProgress value={stats.onBreak} max={20} color="#3b82f6" label="on break" />
          <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
            +3 from last hour
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
