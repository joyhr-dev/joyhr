
import { useState } from "react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { LeaveManagement } from "@/components/hr/LeaveManagement";
import { UserManagement } from "@/components/hr/UserManagement";
import { PeopleManagement } from "@/components/hr/PeopleManagement";
import { PayrollManagement } from "@/components/hr/PayrollManagement";
import { AttendanceManagement } from "@/components/hr/AttendanceManagement";
import { Header } from "@/components/hr/layout/Header";
import { Sidebar } from "@/components/hr/layout/Sidebar";
import { Dashboard } from "@/components/hr/layout/Dashboard";
import { CompanySettings } from "@/components/hr/settings/CompanySettings";
import { FloatingActionButtons } from "@/components/hr/layout/FloatingActionButtons";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

const HRApp = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [peopleSubTab, setPeopleSubTab] = useState("overview");
  const [companySettingsSubTab, setCompanySettingsSubTab] = useState("company-info");
  const [leaveSubTab, setLeaveSubTab] = useState("dashboard");
  const { profile, userRole } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();

  // Create user object compatible with existing components
  const user = {
    id: profile?.id || "",
    name: `${profile?.first_name || ""} ${profile?.last_name || ""}`.trim() || "User",
    email: profile?.email || "",
    role: userRole?.role || "employee",
    avatar: profile?.avatar_url || "",
    department: profile?.department || "General",
    position: profile?.position || "Employee",
    status: profile?.status || "active",
    lastLogin: "Recently"
  };

  const handleAddEmployee = () => {
    setPeopleSubTab("onboarding");
    setActiveTab("people");
    toast({
      title: "Add Employee",
      description: "Redirected to People Management to add a new employee.",
    });
  };

  const handleQuickLeave = () => {
    setLeaveSubTab("dashboard");
    setActiveTab("leave");
    toast({
      title: t('nav.leave'),
      description: "Redirected to Leave Management to submit a request.",
    });
  };

  const handleClockIn = () => {
    setActiveTab("attendance");
    toast({
      title: t('nav.attendance'),
      description: "Redirected to Attendance Management for clock in/out.",
    });
  };

  const handleQuickPayroll = () => {
    setActiveTab("payroll");
    toast({
      title: t('nav.payroll'),
      description: "Redirected to Payroll Management.",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header user={user} />

      <div className="flex">
        <Sidebar 
          user={user} 
          activeTab={activeTab} 
          onTabChange={setActiveTab}
          peopleSubTab={peopleSubTab}
          onPeopleSubTabChange={setPeopleSubTab}
          companySettingsSubTab={companySettingsSubTab}
          onCompanySettingsSubTabChange={setCompanySettingsSubTab}
          leaveSubTab={leaveSubTab}
          onLeaveSubTabChange={setLeaveSubTab}
        />

        {/* Main Content */}
        <main className="flex-1 p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsContent value="dashboard" className="mt-0">
              <Dashboard user={user} />
            </TabsContent>

            <TabsContent value="people" className="mt-0">
              <PeopleManagement 
                user={user} 
                initialSubTab={peopleSubTab}
                onSubTabChange={setPeopleSubTab}
              />
            </TabsContent>

            <TabsContent value="payroll" className="mt-0">
              <PayrollManagement user={user} />
            </TabsContent>

            <TabsContent value="attendance" className="mt-0">
              <AttendanceManagement user={user} />
            </TabsContent>

            <TabsContent value="leave" className="mt-0">
              <LeaveManagement 
                user={user} 
                initialSubTab={leaveSubTab}
                onSubTabChange={setLeaveSubTab}
              />
            </TabsContent>

            {/* Only show User Management for HR/Company admins */}
            {(user.role === 'company_admin' || user.role === 'hr_admin') && (
              <TabsContent value="users" className="mt-0">
                <UserManagement user={user} />
              </TabsContent>
            )}

            {/* Company Settings with submenu navigation */}
            {(user.role === 'company_admin' || user.role === 'hr_admin') && (
              <TabsContent value="company-settings" className="mt-0">
                <CompanySettings 
                  user={user} 
                  initialSubTab={companySettingsSubTab}
                  onSubTabChange={setCompanySettingsSubTab}
                />
              </TabsContent>
            )}
          </Tabs>
        </main>
      </div>

      {/* Floating Action Buttons */}
      <FloatingActionButtons
        user={user}
        onAddEmployee={handleAddEmployee}
        onQuickLeave={handleQuickLeave}
        onClockIn={handleClockIn}
        onQuickPayroll={handleQuickPayroll}
      />
    </div>
  );
};

export default HRApp;
