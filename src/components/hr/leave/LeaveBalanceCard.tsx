
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User } from "lucide-react";
import { CircularProgress } from "../attendance/CircularProgress";

interface LeaveType {
  name: string;
  used: number;
  total: number;
  color: string;
}

interface LeaveBalanceCardProps {
  leaveTypes: LeaveType[];
}

export const LeaveBalanceCard = ({ leaveTypes }: LeaveBalanceCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <User className="w-5 h-5" />
          <span>Leave Balance Overview</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-6">
          {leaveTypes.map((leaveType, index) => (
            <div key={index} className="flex flex-col items-center">
              <CircularProgress
                value={leaveType.used}
                max={leaveType.total}
                color={leaveType.color}
                label={leaveType.name}
              />
              <div className="text-center mt-2">
                <p className="text-xs text-gray-500">{leaveType.used.toFixed(1)}/{leaveType.total.toFixed(1)} days used</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
