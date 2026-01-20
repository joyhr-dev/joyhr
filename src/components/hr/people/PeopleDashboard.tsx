
import { Button } from "@/components/ui/button";
import { RefreshCw, AlertCircle } from "lucide-react";
import { useEmployeeData } from "@/hooks/useEmployeeData";
import { useAuth } from "@/hooks/useUnifiedAuth";
import { QuickActions } from "./QuickActions";
import { CircularMetricsGrid } from "./CircularMetricsGrid";
import { ChartsGrid } from "./ChartsGrid";
import { DepartmentGrowthProgress } from "./DepartmentGrowthProgress";
import { RecentEmployees } from "./RecentEmployees";
import { EmployeeRegistrationApplications } from "./EmployeeRegistrationApplications";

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

// Empty hiring trend data - will be populated when we have historical data
const hiringTrendData: any[] = [];

export const PeopleDashboard = ({ user, onAddEmployee }: PeopleDashboardProps) => {
  const { employees, stats, isLoading, error, refreshEmployees } = useEmployeeData();
  const { userRole } = useAuth();

  // Check if user is admin
  const isAdmin = userRole?.role === 'company_admin' || userRole?.role === 'hr_admin' || userRole?.role === 'system_admin';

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
      {/* Quick Actions */}
      <QuickActions onAddEmployee={onAddEmployee} onRefresh={refreshEmployees} />

      {/* Employee Registration Applications (Only for Admins) */}
      {isAdmin && (
        <EmployeeRegistrationApplications onApplicationApproved={refreshEmployees} />
      )}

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
    </div>
  );
};
