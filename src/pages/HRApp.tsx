
import { Header } from "@/components/hr/layout/Header";
import { Sidebar } from "@/components/hr/layout/Sidebar";
import { FloatingActionButtons } from "@/components/hr/layout/FloatingActionButtons";
import { CompanyHeader } from "@/components/hr/layout/CompanyHeader";
import { useCompanyData } from "@/hooks/useCompanyData";
import { useHRAppState } from "@/hooks/useHRAppState";
import { HRAppMainContent } from "@/components/hr/HRAppMainContent";
import { HRLoadingSpinner } from "@/components/hr/HRLoadingSpinner";
import { HRNoCompanyAccess } from "@/components/hr/HRNoCompanyAccess";
import { AttendanceSetup } from "@/components/hr/attendance/AttendanceSetup";

const HRApp = () => {
  const { currentCompany, userCompanies, isLoading: companyLoading, switchCompany, refreshCompanies } = useCompanyData();

  const {
    activeTab, setActiveTab,
    peopleSubTab, setPeopleSubTab,
    companySettingsSubTab, setCompanySettingsSubTab,
    leaveSubTab, setLeaveSubTab,
    attendanceSubTab, setAttendanceSubTab,
    payrollSubTab, setPayrollSubTab,
    user,
    isAdmin,
    getCurrentUserRole,
    handleAddEmployee,
    handleQuickLeave,
    handleClockIn,
    handleQuickPayroll,
  } = useHRAppState();


  if (companyLoading) {
    return <HRLoadingSpinner />;
  }

  if (!currentCompany) {
    return <HRNoCompanyAccess user={user} />;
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

        {isAdmin && activeTab === 'attendance' && attendanceSubTab === 'settings' ? (
          <main className="flex-1 p-6 overflow-y-auto">
            <AttendanceSetup user={user} currentCompany={currentCompany} refreshCompanies={refreshCompanies} />
          </main>
        ) : (
          <HRAppMainContent
            user={user}
            isAdmin={isAdmin}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            peopleSubTab={peopleSubTab}
            setPeopleSubTab={setPeopleSubTab}
            payrollSubTab={payrollSubTab}
            attendanceSubTab={attendanceSubTab}
            leaveSubTab={leaveSubTab}
            setLeaveSubTab={setLeaveSubTab}
            companySettingsSubTab={companySettingsSubTab}
            setCompanySettingsSubTab={setCompanySettingsSubTab}
            currentCompany={currentCompany}
          />
        )}
      </div>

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
