
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Settings, Edit } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveTypesCardProps {
  user: User;
}

const leaveTypes = [
  {
    name: "Annual Leave",
    description: "Yearly vacation allowance",
    days: "21 days"
  },
  {
    name: "Sick Leave", 
    description: "Medical leave allowance",
    days: "14 days"
  },
  {
    name: "Personal Leave",
    description: "Personal time off", 
    days: "5 days"
  },
  {
    name: "Maternity Leave",
    description: "Maternity/Paternity leave",
    days: "90 days"
  }
];

export const LeaveTypesCard = ({ user }: LeaveTypesCardProps) => {
  const canEditSettings = user.role === 'company_admin' || user.role === 'hr_admin';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center">
          <Settings className="w-4 h-4 mr-2" />
          Leave Types
        </CardTitle>
        <CardDescription>Configure available leave types and allocations</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {leaveTypes.map((leaveType, index) => (
            <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
              <div>
                <span className="font-medium">{leaveType.name}</span>
                <p className="text-sm text-gray-600">{leaveType.description}</p>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant="secondary">{leaveType.days}</Badge>
                {canEditSettings && (
                  <Button variant="ghost" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}

          {canEditSettings && (
            <Button variant="outline" className="w-full">
              Add New Leave Type
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
