
import { useState } from "react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { LeaveManagement } from "@/components/hr/LeaveManagement";
import { UserManagement } from "@/components/hr/UserManagement";
import { PeopleManagement } from "@/components/hr/PeopleManagement";
import { Header } from "@/components/hr/layout/Header";
import { Sidebar } from "@/components/hr/layout/Sidebar";
import { Dashboard } from "@/components/hr/layout/Dashboard";
import { CompanySettings } from "@/components/hr/settings/CompanySettings";
import { FloatingActionButtons } from "@/components/hr/layout/FloatingActionButtons";
import { CompanyHeader } from "@/components/hr/layout/CompanyHeader";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCompanyData } from "@/hooks/useCompanyData";

// Attendance Components
import { AttendanceDashboard } from "@/components/hr/attendance/AttendanceDashboard";
import { Timesheets } from "@/components/hr/attendance/Timesheets";
import { AttendanceApproval } from "@/components/hr/attendance/AttendanceApproval";
import { AttendanceReports } from "@/components/hr/attendance/AttendanceReports";

// Payroll Components
import { PayrollDashboard } from "@/components/hr/payroll/PayrollDashboard";
import { PayrollProcessing } from "@/components/hr/payroll/PayrollProcessing";
import { Payslips } from "@/components/hr/payroll/Payslips";
import { PayrollReports } from "@/components/hr/payroll/PayrollReports";
import { PayrollSettings } from "@/components/hr/payroll/PayrollSettings";

const HRApp = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [peopleSubTab, setPeopleSubTab] = useState("overview");
  const [companySettingsSubTab, setCompanySettingsSubTab] = useState("company-info");
  const [leaveSubTab, setLeaveSubTab] = useState("dashboard");
  const [attendanceSubTab, setAttendanceSubTab] = useState("dashboard");
  const [payrollSubTab, setPayrollSubTab] = useState("dashboard");
  const { profile, userRole } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const { currentCompany, userCompanies, isLoading: companyLoading, switchCompany } = useCompanyData();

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
  
  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin';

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
    setAttendanceSubTab("dashboard");
    toast({
      title: t('nav.attendance'),
      description: "Redirected to Attendance Management for clock in/out.",
    });
  };

  const handleQuickPayroll = () => {
    setActiveTab("payroll");
    setPayrollSubTab("dashboard");
    toast({
      title: t('nav.payroll'),
      description: "Redirected to Payroll Management.",
    });
  };

  const getCurrentUserRole = () => {
    if (!currentCompany) return undefined;
    const userCompany = userCompanies.find(uc => uc.company_id === currentCompany.id);
    return userCompany?.role;
  };

  if (companyLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Loading company data...</p>
        </div>
      </div>
    );
  }

  if (!currentCompany) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header user={user} />
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              No Company Access
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              You don't have access to any companies yet. Please contact your administrator.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header user={user} />
      <CompanyHeader company={currentCompany} userRole={getCurrentUserRole()} />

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
          attendanceSubTab={attendanceSubTab}
          onAttendanceSubTabChange={setAttendanceSubTab}
          payrollSubTab={payrollSubTab}
          onPayrollSubTabChange={setPayrollSubTab}
          currentCompany={currentCompany}
          userCompanies={userCompanies}
          onCompanySwitch={switchCompany}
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
              {payrollSubTab === 'dashboard' && <PayrollDashboard user={user} />}
              {isAdmin && payrollSubTab === 'processing' && <PayrollProcessing user={user} />}
              {payrollSubTab === 'payslips' && <Payslips user={user} />}
              {payrollSubTab === 'reports' && <PayrollReports user={user} />}
              {isAdmin && payrollSubTab === 'settings' && <PayrollSettings user={user} />}
            </TabsContent>

            <TabsContent value="attendance" className="mt-0">
              {attendanceSubTab === 'dashboard' && <AttendanceDashboard user={user} />}
              {attendanceSubTab === 'timesheets' && <Timesheets user={user} />}
              {isAdmin && attendanceSubTab === 'approvals' && <AttendanceApproval user={user} />}
              {attendanceSubTab === 'reports' && <AttendanceReports user={user} />}
            </TabsContent>

            <TabsContent value="leave" className="mt-0">
              <LeaveManagement 
                user={user} 
                initialSubTab={leaveSubTab}
                onSubTabChange={setLeaveSubTab}
              />
            </TabsContent>

            {/* Only show User Management for HR/Company admins */}
            {isAdmin && (
              <TabsContent value="users" className="mt-0">
                <UserManagement user={user} />
              </TabsContent>
            )}

            {/* Company Settings with submenu navigation */}
            {isAdmin && (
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
