
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CompanyInformation } from "./sections/CompanyInformation";
import { DepartmentsManagement } from "./sections/DepartmentsManagement";
import { WorkingHoursSettings } from "./sections/WorkingHoursSettings";
import { CompanyManagementSettings } from "./sections/CompanyManagementSettings";
import { PublicHolidaysSettings } from "./PublicHolidaysSettings";
import { RestDaysSettings } from "./RestDaysSettings";
import { ShiftsManagement } from "./ShiftsManagement";
import { ShiftAssignments } from "./ShiftAssignments";
import { HolidayAutoImport } from "./HolidayAutoImport";
import { Building2, Users, Clock, Settings, Calendar, Sun, Repeat, UserPlus, Download } from "lucide-react";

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

  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Company Settings</h2>
        <p className="text-gray-600">Configure company information and preferences</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-9">
          <TabsTrigger value="company-info" className="flex items-center space-x-2">
            <Building2 className="w-4 h-4" />
            <span className="hidden md:inline">Company Info</span>
            <span className="md:hidden">Info</span>
          </TabsTrigger>
          <TabsTrigger value="departments" className="flex items-center space-x-2">
            <Users className="w-4 h-4" />
            <span className="hidden md:inline">Departments</span>
            <span className="md:hidden">Dept</span>
          </TabsTrigger>
          <TabsTrigger value="working-hours" className="flex items-center space-x-2">
            <Clock className="w-4 h-4" />
            <span className="hidden md:inline">Working Hours</span>
            <span className="md:hidden">Hours</span>
          </TabsTrigger>
          <TabsTrigger value="rest-days" className="flex items-center space-x-2">
            <Sun className="w-4 h-4" />
            <span className="hidden md:inline">Rest Days</span>
            <span className="md:hidden">Rest</span>
          </TabsTrigger>
          <TabsTrigger value="holidays" className="flex items-center space-x-2">
            <Calendar className="w-4 h-4" />
            <span className="hidden lg:inline">Holidays</span>
            <span className="lg:hidden">🎉</span>
          </TabsTrigger>
          <TabsTrigger value="holiday-import" className="flex items-center space-x-2">
            <Download className="w-4 h-4" />
            <span className="hidden lg:inline">Import</span>
            <span className="lg:hidden">📥</span>
          </TabsTrigger>
          <TabsTrigger value="shifts" className="flex items-center space-x-2">
            <Repeat className="w-4 h-4" />
            <span className="hidden lg:inline">Shifts</span>
            <span className="lg:hidden">⏰</span>
          </TabsTrigger>
          <TabsTrigger value="shift-assignments" className="flex items-center space-x-2">
            <UserPlus className="w-4 h-4" />
            <span className="hidden lg:inline">Assignments</span>
            <span className="lg:hidden">👥</span>
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="company-management" className="flex items-center space-x-2">
              <Settings className="w-4 h-4" />
              <span className="hidden lg:inline">Management</span>
              <span className="lg:hidden">⚙️</span>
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

        <TabsContent value="rest-days" className="mt-6">
          <RestDaysSettings />
        </TabsContent>

        <TabsContent value="holidays" className="mt-6">
          <PublicHolidaysSettings />
        </TabsContent>

        <TabsContent value="holiday-import" className="mt-6">
          <HolidayAutoImport />
        </TabsContent>

        <TabsContent value="shifts" className="mt-6">
          <ShiftsManagement />
        </TabsContent>

        <TabsContent value="shift-assignments" className="mt-6">
          <ShiftAssignments />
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
