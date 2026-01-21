
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { LeaveManagement } from "@/components/hr/LeaveManagement";
import { UserManagement } from "@/components/hr/UserManagement";
import { PeopleManagement } from "@/components/hr/PeopleManagement";
import { GroupManagement } from "@/components/hr/GroupManagement";
import { Dashboard } from "@/components/hr/layout/Dashboard";
import { CompanySettings } from "@/components/hr/settings/CompanySettings";
import { AttendanceDashboard } from "@/components/hr/attendance/AttendanceDashboard";
import { Timesheets } from "@/components/hr/attendance/Timesheets";
import { AttendanceApproval } from "@/components/hr/attendance/AttendanceApproval";
import { AttendanceReports } from "@/components/hr/attendance/AttendanceReports";
import { AttendanceSetup } from "@/components/hr/attendance/AttendanceSetup";
import { PayrollDashboard } from "@/components/hr/payroll/PayrollDashboard";
import { PayrollProcessing } from "@/components/hr/payroll/PayrollProcessing";
import { Payslips } from "@/components/hr/payroll/Payslips";
import { PayrollReports } from "@/components/hr/payroll/PayrollReports";
import { PayrollSettings } from "@/components/hr/payroll/PayrollSettings";
import { PayrollSettingsTabs } from "@/components/hr/payroll/PayrollSettingsTabs";
import { AdminDashboard } from "@/components/hr/layout/AdminDashboard";
import { SystemAdminDashboard } from "@/components/hr/SystemAdminDashboard";
import { ReportsAssistant } from "@/components/hr/reports/ReportsAssistant";
import { AppUser } from "@/types/user";
import { Company } from "@/types/company";

interface HRAppMainContentProps {
  user: AppUser;
  isAdmin: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  peopleSubTab: string;
  setPeopleSubTab: (subTab: string) => void;
  payrollSubTab: string;
  attendanceSubTab: string;
  leaveSubTab: string;
  setLeaveSubTab: (subTab: string) => void;
  companySettingsSubTab: string;
  setCompanySettingsSubTab: (subTab: string) => void;
  currentCompany: Company | null;
  isSystemAdmin?: boolean;
}

export const HRAppMainContent = ({
  user,
  isAdmin,
  activeTab,
  setActiveTab,
  peopleSubTab,
  setPeopleSubTab,
  payrollSubTab,
  attendanceSubTab,
  leaveSubTab,
  setLeaveSubTab,
  companySettingsSubTab,
  setCompanySettingsSubTab,
  currentCompany,
  isSystemAdmin = false
}: HRAppMainContentProps) => {
  return (
    <main className="flex-1 p-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsContent value="dashboard" className="mt-0">
          <Dashboard user={user} />
        </TabsContent>

        <TabsContent value="people" className="mt-0">
          <PeopleManagement 
            user={user} 
            currentCompany={currentCompany}
            initialSubTab={peopleSubTab}
            onSubTabChange={setPeopleSubTab}
          />
        </TabsContent>

        <TabsContent value="payroll" className="mt-0">
          {payrollSubTab === 'dashboard' && <PayrollDashboard user={user} />}
          {isAdmin && payrollSubTab === 'processing' && <PayrollProcessing user={user} />}
          {payrollSubTab === 'payslips' && <Payslips user={user} />}
          {payrollSubTab === 'reports' && <PayrollReports user={user} />}
          {isAdmin && payrollSubTab === 'settings' && <PayrollSettingsTabs user={user} />}
        </TabsContent>

        <TabsContent value="attendance" className="mt-0">
          {attendanceSubTab === 'dashboard' && <AttendanceDashboard user={user} currentCompany={currentCompany} />}
          {attendanceSubTab === 'timesheets' && <Timesheets user={user} />}
          {isAdmin && attendanceSubTab === 'approvals' && <AttendanceApproval user={user} />}
          {attendanceSubTab === 'reports' && <AttendanceReports user={user} />}
          {isAdmin && attendanceSubTab === 'settings' && <AttendanceSetup user={user} currentCompany={currentCompany} />}
        </TabsContent>

        <TabsContent value="leave" className="mt-0">
          <LeaveManagement 
            user={user} 
            initialSubTab={leaveSubTab}
            onSubTabChange={setLeaveSubTab}
          />
        </TabsContent>

        <TabsContent value="groups" className="mt-0">
          <GroupManagement 
            user={user} 
            currentCompany={currentCompany}
          />
        </TabsContent>

        <TabsContent value="reports-assistant" className="mt-0">
          <ReportsAssistant user={user} />
        </TabsContent>

        {isAdmin && (
          <TabsContent value="users" className="mt-0">
            <UserManagement user={user} />
          </TabsContent>
        )}

        {isAdmin && (
          <TabsContent value="company-settings" className="mt-0">
            <CompanySettings 
              user={user} 
              initialSubTab={companySettingsSubTab}
              onSubTabChange={setCompanySettingsSubTab}
            />
          </TabsContent>
        )}

        {/* System Admin specific tabs */}
        {user.role === 'system_admin' && (
          <TabsContent value="system-management" className="mt-0">
            <AdminDashboard 
              user={user} 
              companies={[]} 
              selectedCompany={currentCompany}
              onSelectCompany={() => {}}
            />
          </TabsContent>
        )}

        {user.role === 'system_admin' && (
          <TabsContent value="company-management" className="mt-0">
            <SystemAdminDashboard 
              user={user} 
              onCompanyCreated={() => {
                // This will be handled by the parent component
                window.location.reload();
              }}
            />
          </TabsContent>
        )}
      </Tabs>
    </main>
  );
};
