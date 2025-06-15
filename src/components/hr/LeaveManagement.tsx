
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { LeaveDashboard } from "./leave/LeaveDashboard";
import { LeaveAdministration } from "./leave/LeaveAdministration";
import { LeaveConfiguration } from "./leave/LeaveConfiguration";
import { LeaveReports } from "./leave/LeaveReports";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveManagementProps {
  user: User;
  initialSubTab?: string;
  onSubTabChange?: (tab: string) => void;
}

export const LeaveManagement = ({ 
  user, 
  initialSubTab = "dashboard",
  onSubTabChange 
}: LeaveManagementProps) => {
  const [activeSubTab, setActiveSubTab] = useState(initialSubTab);
  const [viewMode, setViewMode] = useState<"self" | "company">("self");

  const canViewCompany = user.role === 'company_admin' || user.role === 'hr_admin';

  useEffect(() => {
    setActiveSubTab(initialSubTab);
  }, [initialSubTab]);

  const handleSubTabChange = (tab: string) => {
    setActiveSubTab(tab);
    onSubTabChange?.(tab);
  };

  const getPageTitle = () => {
    switch (activeSubTab) {
      case "dashboard":
        return "Leave Dashboard";
      case "administration":
        return "Leave Administration";
      case "configuration":
        return "Leave Configuration";
      case "reports":
        return "Leave Reports";
      default:
        return "Leave Management";
    }
  };

  const getPageDescription = () => {
    switch (activeSubTab) {
      case "dashboard":
        return "Comprehensive leave analytics and insights";
      case "administration":
        return "Manage and approve leave requests";
      case "configuration":
        return "Configure leave types, policies, and approval workflows";
      case "reports":
        return "Generate detailed leave reports and analytics";
      default:
        return "Leave management system";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with View Toggle */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{getPageTitle()}</h2>
          <p className="text-gray-600">{getPageDescription()}</p>
        </div>
        
        {canViewCompany && (
          <div className="flex items-center space-x-2">
            <Label htmlFor="view-mode">View:</Label>
            <Select value={viewMode} onValueChange={(value: "self" | "company") => setViewMode(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="self">Self</SelectItem>
                <SelectItem value="company">Company</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <Card>
        <CardContent className="p-6">
          {activeSubTab === "dashboard" && (
            <LeaveDashboard user={user} />
          )}

          {activeSubTab === "administration" && (
            <LeaveAdministration user={user} />
          )}

          {activeSubTab === "configuration" && (
            <LeaveConfiguration user={user} />
          )}

          {activeSubTab === "reports" && (
            <LeaveReports user={user} />
          )}
        </CardContent>
      </Card>
    </div>
  );
};
