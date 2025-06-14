
import { useState, useEffect } from "react";
import { CompanySettingsNavigation } from "./CompanySettingsNavigation";
import { CompanyInformation } from "./sections/CompanyInformation";
import { DepartmentsManagement } from "./sections/DepartmentsManagement";
import { WorkingHoursSettings } from "./sections/WorkingHoursSettings";
import { ManageableListSettings } from "./sections/ManageableListSettings";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Briefcase, 
  Calendar, 
  Shield, 
  FileText, 
  Settings 
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface CompanySettingsProps {
  user: User;
  initialSubTab?: string;
  onSubTabChange?: (tab: string) => void;
}

export const CompanySettings = ({ 
  user, 
  initialSubTab = "company-info", 
  onSubTabChange 
}: CompanySettingsProps) => {
  const [activeTab, setActiveTab] = useState(initialSubTab);
  
  // State for manageable lists
  const [employeeTypes, setEmployeeTypes] = useState([
    "Permanent", "Contract", "Part-time", "Intern", "Consultant"
  ]);

  const [gradeLevels, setGradeLevels] = useState([
    "Executive", "Senior Executive", "Assistant Manager", 
    "Manager", "Senior Manager", "Assistant General Manager", 
    "General Manager", "Director"
  ]);

  const [leaveTypes, setLeaveTypes] = useState([
    "Annual Leave", "Medical Leave", "Emergency Leave", 
    "Maternity Leave", "Paternity Leave", "Compassionate Leave"
  ]);

  // Sync with external state
  useEffect(() => {
    setActiveTab(initialSubTab);
  }, [initialSubTab]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    onSubTabChange?.(tab);
  };

  const renderContent = () => {
    switch (activeTab) {
      case "company-info":
        return <CompanyInformation />;
      case "departments":
        return <DepartmentsManagement />;
      case "working-hours":
        return <WorkingHoursSettings />;
      case "employee-types":
        return (
          <ManageableListSettings
            title="Employee Types"
            description="Manage different types of employment contracts"
            icon={Briefcase}
            items={employeeTypes}
            onItemsChange={setEmployeeTypes}
            placeholder="Add new employee type"
          />
        );
      case "grade-levels":
        return (
          <ManageableListSettings
            title="Grade Levels"
            description="Manage organizational hierarchy and grade levels"
            icon={Shield}
            items={gradeLevels}
            onItemsChange={setGradeLevels}
            placeholder="Add new grade level"
          />
        );
      case "leave-types":
        return (
          <ManageableListSettings
            title="Leave Types"
            description="Manage different types of leave available to employees"
            icon={Calendar}
            items={leaveTypes}
            onItemsChange={setLeaveTypes}
            placeholder="Add new leave type"
          />
        );
      case "policies":
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>Company Policies</span>
              </CardTitle>
              <CardDescription>Manage company policies and documents</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">Policy management features coming soon...</p>
            </CardContent>
          </Card>
        );
      case "system-settings":
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="w-5 h-5" />
                <span>System Settings</span>
              </CardTitle>
              <CardDescription>Configure system-wide settings and preferences</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">System settings features coming soon...</p>
            </CardContent>
          </Card>
        );
      default:
        return <CompanyInformation />;
    }
  };

  return (
    <div className="flex h-full">
      <CompanySettingsNavigation 
        activeTab={activeTab} 
        onTabChange={handleTabChange} 
      />
      <div className="flex-1 p-6 overflow-auto">
        {renderContent()}
      </div>
    </div>
  );
};
