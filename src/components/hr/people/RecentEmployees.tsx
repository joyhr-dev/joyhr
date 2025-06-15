
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { Employee } from "@/hooks/useEmployeeData";

interface RecentEmployeesProps {
  employees: Employee[];
}

export const RecentEmployees = ({ employees }: RecentEmployeesProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Employees</CardTitle>
        <CardDescription>Latest additions to your team</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {employees.slice(0, 4).map((employee) => (
            <div key={employee.id} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-blue-600">
                    {employee.full_name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-sm">{employee.full_name}</p>
                  <p className="text-xs text-gray-500">{employee.job_title}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm">
                <Eye className="w-4 h-4" />
              </Button>
            </div>
          ))}
          {employees.length === 0 && (
            <p className="text-center text-gray-500 py-4">No employees found</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
