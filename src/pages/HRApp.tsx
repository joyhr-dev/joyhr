import React from 'react';
import { useHRAppState } from '@/hooks/useHRAppState';
import { useCompanyContext } from '@/hooks/useUnifiedCompany';
import { Sidebar } from '@/components/hr/layout/Sidebar';
import { HRAppMainContent } from '@/components/hr/HRAppMainContent';
import { Header } from '@/components/hr/layout/Header';
import { Company } from '@/types/company';

const HRApp = () => {
  const {
    activeTab,
    setActiveTab,
    peopleSubTab,
    setPeopleSubTab,
    companySettingsSubTab,
    setCompanySettingsSubTab,
    leaveSubTab,
    setLeaveSubTab,
    attendanceSubTab,
    setAttendanceSubTab,
    payrollSubTab,
    setPayrollSubTab,
    user,
    isAdmin,
  } = useHRAppState();

  const { currentCompany, userCompanies, switchCompany } = useCompanyContext();

  const isSystemAdmin = user.role === 'system_admin';

  const handleCompanySwitch = (company: Company) => {
    switchCompany(company);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Header - Full width, spans over sidebar */}
      <Header 
        user={user} 
        currentCompany={currentCompany}
        userCompanies={userCompanies}
        onCompanySwitch={handleCompanySwitch}
      />
      {/* Main container with Sidebar and Content */}
      <div className="flex flex-1 overflow-hidden">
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
          onCompanySwitch={handleCompanySwitch}
        />
        <div className="flex flex-col flex-1 overflow-y-auto">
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
            isSystemAdmin={isSystemAdmin}
          />
        </div>
      </div>
    </div>
  );
};

export default HRApp;



