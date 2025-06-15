
import { Card } from "@/components/ui/card";
import { CircularMetric } from "./CircularMetric";
import { EmployeeStats } from "@/hooks/useEmployeeData";

interface CircularMetricsGridProps {
  stats: EmployeeStats;
}

export const CircularMetricsGrid = ({ stats }: CircularMetricsGridProps) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      <Card className="p-6">
        <CircularMetric 
          value={stats.totalEmployees} 
          total={50} 
          label="Total Employees" 
          color="#3b82f6" 
        />
      </Card>
      <Card className="p-6">
        <CircularMetric 
          value={stats.activeEmployees} 
          total={stats.totalEmployees || 1} 
          label="Active Rate" 
          color="#22c55e" 
        />
      </Card>
      <Card className="p-6">
        <CircularMetric 
          value={stats.onProbation} 
          total={stats.totalEmployees || 1} 
          label="On Probation" 
          color="#eab308" 
        />
      </Card>
      <Card className="p-6">
        <CircularMetric 
          value={stats.departments} 
          total={10} 
          label="Departments" 
          color="#8b5cf6" 
        />
      </Card>
    </div>
  );
};
