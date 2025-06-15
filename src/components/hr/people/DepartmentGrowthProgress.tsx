
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface DepartmentGrowthData {
  department: string;
  Q1: number;
  Q2: number;
  growth: number;
}

interface DepartmentGrowthProgressProps {
  departmentGrowthData: DepartmentGrowthData[];
}

export const DepartmentGrowthProgress = ({ departmentGrowthData }: DepartmentGrowthProgressProps) => {
  if (departmentGrowthData.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Department Growth Progress</CardTitle>
        <CardDescription>Year-over-year growth by department</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {departmentGrowthData.map((dept, index) => (
            <div key={index}>
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium">{dept.department}</span>
                <span className="text-sm text-gray-600">
                  {dept.Q1} → {dept.Q2} (+{dept.growth}%)
                </span>
              </div>
              <Progress value={Math.min(dept.growth, 100)} className="h-3" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
