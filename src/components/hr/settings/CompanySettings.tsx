
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CompanyInformation } from "./sections/CompanyInformation";
import { DepartmentsManagement } from "./sections/DepartmentsManagement";
import { WorkingHoursSettings } from "./sections/WorkingHoursSettings";
import { CompanyManagementSettings } from "./sections/CompanyManagementSettings";
import { Building2, Users, Clock, Settings } from "lucide-react";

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
  onSubTabChange?: (subTab: string) => void;
}

export const CompanySettings = ({ user, initialSubTab = "company-info", onSubTabChange }: CompanySettingsProps) => {
  const [activeTab, setActiveTab] = useState(initialSubTab);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    onSubTabChange?.(tab);
  };

  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Company Settings</h2>
        <p className="text-gray-600">Configure company information and preferences</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="company-info" className="flex items-center space-x-2">
            <Building2 className="w-4 h-4" />
            <span>Company Info</span>
          </TabsTrigger>
          <TabsTrigger value="departments" className="flex items-center space-x-2">
            <Users className="w-4 h-4" />
            <span>Departments</span>
          </TabsTrigger>
          <TabsTrigger value="working-hours" className="flex items-center space-x-2">
            <Clock className="w-4 h-4" />
            <span>Working Hours</span>
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="company-management" className="flex items-center space-x-2">
              <Settings className="w-4 h-4" />
              <span>Management</span>
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="company-info" className="mt-6">
          <CompanyInformation user={user} />
        </TabsContent>

        <TabsContent value="departments" className="mt-6">
          <DepartmentsManagement user={user} />
        </TabsContent>

        <TabsContent value="working-hours" className="mt-6">
          <WorkingHoursSettings user={user} />
        </TabsContent>

        {isAdmin && (
          <TabsContent value="company-management" className="mt-6">
            <CompanyManagementSettings />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};
