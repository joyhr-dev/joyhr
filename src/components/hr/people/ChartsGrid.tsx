
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from "recharts";
import { TrendingUp, BarChart3, Building } from "lucide-react";
import { EmployeeStats } from "@/hooks/useEmployeeData";

interface DepartmentGrowthData {
  department: string;
  Q1: number;
  Q2: number;
  growth: number;
}

interface ChartsGridProps {
  stats: EmployeeStats;
  departmentGrowthData: DepartmentGrowthData[];
  hiringTrendData: Array<{
    month: string;
    hires: number;
    departures: number;
    net: number;
  }>;
}

export const ChartsGrid = ({ stats, departmentGrowthData, hiringTrendData }: ChartsGridProps) => {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Hiring Trends - Line Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <span>Hiring Trends</span>
          </CardTitle>
          <CardDescription>Monthly hiring vs departures (sample data)</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              hires: { label: "Hires", color: "#22c55e" },
              departures: { label: "Departures", color: "#ef4444" },
              net: { label: "Net Growth", color: "#3b82f6" }
            }}
            className="h-80 w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hiringTrendData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Line type="monotone" dataKey="hires" stroke="#22c55e" strokeWidth={2} />
                <Line type="monotone" dataKey="departures" stroke="#ef4444" strokeWidth={2} />
                <Line type="monotone" dataKey="net" stroke="#3b82f6" strokeWidth={3} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Department Distribution - Pie Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-purple-600" />
            <span>Department Distribution</span>
          </CardTitle>
          <CardDescription>Current employee distribution by department</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={stats.departmentData.reduce((config, dept) => ({
              ...config,
              [dept.name]: { label: dept.name, color: dept.color }
            }), {})}
            className="h-80 w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.departmentData}
                  cx="50%"
                  cy="45%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="name"
                >
                  {stats.departmentData.map((entry, index) => (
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

      {/* Department Growth - Bar Chart */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Building className="w-5 h-5 text-orange-600" />
            <span>Department Growth</span>
          </CardTitle>
          <CardDescription>Quarterly growth by department</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              Q1: { label: "Q1", color: "#e5e7eb" },
              Q2: { label: "Q2", color: "#3b82f6" }
            }}
            className="h-80 w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentGrowthData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="Q1" fill="#e5e7eb" />
                <Bar dataKey="Q2" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
};
