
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

interface LeaveHeaderProps {
  user: User;
  activeSubTab: string;
  viewMode: "self" | "company";
  onViewModeChange: (mode: "self" | "company") => void;
}

export const LeaveHeader = ({ 
  user, 
  activeSubTab, 
  viewMode, 
  onViewModeChange 
}: LeaveHeaderProps) => {
  const canViewCompany = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';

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
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">{getPageTitle()}</h2>
        <p className="text-gray-600">{getPageDescription()}</p>
      </div>
      
      {canViewCompany && (
        <div className="flex items-center space-x-2">
          <Label htmlFor="view-mode">View:</Label>
          <Select value={viewMode} onValueChange={onViewModeChange}>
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
  );
};
