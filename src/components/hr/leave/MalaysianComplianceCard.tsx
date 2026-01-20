import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Info, FileText, Scale } from "lucide-react";
import { useLeaveManagement } from "@/hooks/useLeaveManagement";
import { MALAYSIAN_LEAVE_REQUIREMENTS } from "@/types/leave";

interface MalaysianComplianceCardProps {
  user: {
    role: string;
  };
}

export const MalaysianComplianceCard = ({ user }: MalaysianComplianceCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const {
    leavePolicy,
    isLoading
  } = useLeaveManagement();



  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center">
          <Scale className="w-4 h-4 mr-2" />
          Malaysian Compliance
        </CardTitle>
        <CardDescription>
          Ensure your leave policy complies with Malaysian Employment Act 1955
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Malaysian Requirements */}
          <div className="space-y-3">
            <h4 className="font-medium flex items-center">
              <FileText className="w-4 h-4 mr-2" />
              Malaysian Legal Requirements
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Annual Leave</span>
                  <Badge variant="outline" className="text-xs">
                    Min: {MALAYSIAN_LEAVE_REQUIREMENTS.annualLeave.minimum} days
                  </Badge>
                </div>
                <p className="text-xs text-gray-600">
                  {MALAYSIAN_LEAVE_REQUIREMENTS.annualLeave.notes}
                </p>
              </div>

              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Sick Leave</span>
                  <Badge variant="outline" className="text-xs">
                    Min: {MALAYSIAN_LEAVE_REQUIREMENTS.sickLeave.minimum} days
                  </Badge>
                </div>
                <p className="text-xs text-gray-600">
                  {MALAYSIAN_LEAVE_REQUIREMENTS.sickLeave.notes}
                </p>
              </div>

              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Maternity Leave</span>
                  <Badge variant="outline" className="text-xs">
                    Min: {MALAYSIAN_LEAVE_REQUIREMENTS.maternityLeave.minimum} days
                  </Badge>
                </div>
                <p className="text-xs text-gray-600">
                  {MALAYSIAN_LEAVE_REQUIREMENTS.maternityLeave.notes}
                </p>
              </div>

              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Public Holidays</span>
                  <Badge variant="outline" className="text-xs">
                    Min: {MALAYSIAN_LEAVE_REQUIREMENTS.publicHolidays.minimum} days
                  </Badge>
                </div>
                <p className="text-xs text-gray-600">
                  {MALAYSIAN_LEAVE_REQUIREMENTS.publicHolidays.notes}
                </p>
              </div>
            </div>
          </div>

          {/* Current Policy Summary */}
          {leavePolicy && (
            <div className="space-y-3">
              <h4 className="font-medium">Current Policy Summary</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-lg font-bold text-blue-600">
                    {leavePolicy.annualLeaveDays}
                  </div>
                  <div className="text-xs text-gray-600">Annual Leave</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-lg font-bold text-red-600">
                    {leavePolicy.sickLeaveDays}
                  </div>
                  <div className="text-xs text-gray-600">Sick Leave</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-lg font-bold text-purple-600">
                    {leavePolicy.maternityLeaveDays}
                  </div>
                  <div className="text-xs text-gray-600">Maternity</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-lg font-bold text-green-600">
                    {leavePolicy.carryOverDays}
                  </div>
                  <div className="text-xs text-gray-600">Carry Over</div>
                </div>
              </div>
            </div>
          )}

          {/* Additional Information */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-start space-x-2">
              <Info className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <h5 className="font-medium text-blue-900 mb-1">Important Notes</h5>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Malaysian Employment Act 1955 sets minimum leave requirements</li>
                  <li>• Companies can offer more generous leave policies</li>
                  <li>• Statutory leave types must be provided to all employees</li>
                  <li>• Regular compliance checks are recommended</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

