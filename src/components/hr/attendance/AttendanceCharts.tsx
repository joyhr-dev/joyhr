
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, MapPin } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

interface AttendanceStatsData {
  present: number;
  absent: number;
  late: number;
  onBreak: number;
}

interface Location {
  id: number;
  name: string;
  address: string;
  employees: number;
  status: string;
}

interface AttendanceChartsProps {
  attendanceStats: AttendanceStatsData;
  locations: Location[];
  selectedLocation: string | null;
  onLocationSelect: (location: string) => void;
}

export const AttendanceCharts = ({ 
  attendanceStats, 
  locations, 
  selectedLocation, 
  onLocationSelect 
}: AttendanceChartsProps) => {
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
            className="h-80 w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={attendanceData}
                  cx="50%"
                  cy="45%"
                  innerRadius={50}
                  outerRadius={90}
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
            className="h-80 w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={locationData}
                  cx="50%"
                  cy="45%"
                  outerRadius={90}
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
                onClick={() => onLocationSelect(location.name)}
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
    </div>
  );
};
