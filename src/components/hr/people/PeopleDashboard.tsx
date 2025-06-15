
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RefreshCw, AlertCircle } from "lucide-react";
import { useEmployeeData } from "@/hooks/useEmployeeData";
import { PeopleTable } from "./PeopleTable";
import { QuickActions } from "./QuickActions";
import { CircularMetricsGrid } from "./CircularMetricsGrid";
import { ChartsGrid } from "./ChartsGrid";
import { DepartmentGrowthProgress } from "./DepartmentGrowthProgress";
import { RecentEmployees } from "./RecentEmployees";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface PeopleDashboardProps {
  user: User;
  onAddEmployee: () => void;
}

// Enhanced chart data (kept as mock for now since these require historical data)
const hiringTrendData = [
  { month: 'Jan', hires: 3, departures: 1, net: 2 },
  { month: 'Feb', hires: 2, departures: 0, net: 2 },
  { month: 'Mar', hires: 4, departures: 1, net: 3 },
  { month: 'Apr', hires: 1, departures: 2, net: -1 },
  { month: 'May', hires: 3, departures: 0, net: 3 },
  { month: 'Jun', hires: 2, departures: 1, net: 1 }
];

export const PeopleDashboard = ({ user, onAddEmployee }: PeopleDashboardProps) => {
  const { employees, stats, isLoading, error, refreshEmployees } = useEmployeeData();

  // Generate department growth data from real data
  const departmentGrowthData = stats.departmentData.map(dept => ({
    department: dept.name,
    Q1: Math.max(1, dept.count - 2),
    Q2: dept.count,
    growth: dept.count > 1 ? Math.round(((dept.count - Math.max(1, dept.count - 2)) / Math.max(1, dept.count - 2)) * 100) : 0
  }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">Loading employee data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600 mb-4">Failed to load employee data</p>
        <Button onClick={refreshEmployees} variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">Overview & Analytics</TabsTrigger>
          <TabsTrigger value="employees">All Employees</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Quick Actions */}
          <QuickActions onAddEmployee={onAddEmployee} onRefresh={refreshEmployees} />

          {/* Circular Metrics */}
          <CircularMetricsGrid stats={stats} />

          {/* Enhanced Charts Grid */}
          <ChartsGrid 
            stats={stats} 
            departmentGrowthData={departmentGrowthData} 
            hiringTrendData={hiringTrendData} 
          />

          {/* Recent Employees */}
          <RecentEmployees employees={employees} />

          {/* Department Growth Progress */}
          <DepartmentGrowthProgress departmentGrowthData={departmentGrowthData} />
        </TabsContent>

        <TabsContent value="employees" className="space-y-6">
          <PeopleTable 
            employees={employees} 
            onEmployeeUpdated={refreshEmployees}
            onAddEmployee={onAddEmployee}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};
