
import { useLanguage } from "@/contexts/LanguageContext";
import { SidebarNavigation } from "./SidebarNavigation";
import { SidebarSubMenu } from "./SidebarSubMenu";
import { SidebarAdminSection } from "./SidebarAdminSection";
import { SidebarSearch } from "./SidebarSearch";
import { Company, UserCompanyAccess } from "@/types/company";
import { AppUser } from "@/types/user";

interface SidebarProps {
  user: AppUser;
  activeTab: string;
  onTabChange: (tab: string) => void;
  peopleSubTab?: string;
  onPeopleSubTabChange?: (subTab: string) => void;
  companySettingsSubTab?: string;
  onCompanySettingsSubTabChange?: (subTab: string) => void;
  leaveSubTab?: string;
  onLeaveSubTabChange?: (subTab: string) => void;
  attendanceSubTab?: string;
  onAttendanceSubTabChange?: (subTab: string) => void;
  payrollSubTab?: string;
  onPayrollSubTabChange?: (subTab: string) => void;
  currentCompany: Company | null;
  userCompanies: UserCompanyAccess[];
  onCompanySwitch: (company: Company) => void;
}

export const Sidebar = ({ 
  user, 
  activeTab, 
  onTabChange, 
  peopleSubTab, 
  onPeopleSubTabChange,
  companySettingsSubTab,
  onCompanySettingsSubTabChange,
  leaveSubTab,
  onLeaveSubTabChange,
  attendanceSubTab,
  onAttendanceSubTabChange,
  payrollSubTab,
  onPayrollSubTabChange,
  currentCompany,
  userCompanies,
  onCompanySwitch
}: SidebarProps) => {
  const { t } = useLanguage();
  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';

  return (
    <aside className="w-64 bg-gradient-to-b from-slate-50 to-gray-100/50 dark:from-gray-900 dark:to-gray-950 border-r border-gray-200/60 dark:border-gray-700/50 h-full overflow-y-auto overflow-x-hidden relative backdrop-blur-sm scrollbar-thin scrollbar-track-transparent scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 hover:scrollbar-thumb-gray-400 dark:hover:scrollbar-thumb-gray-500">
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-slate-100/30 dark:from-gray-800/20 dark:to-gray-900/30 pointer-events-none"></div>
      
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-50/40 to-transparent dark:from-blue-950/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-indigo-50/40 to-transparent dark:from-indigo-950/20 rounded-full blur-2xl"></div>
      
      <div className="relative z-10 p-6">
        {/* Search Component */}
        <SidebarSearch
          user={user}
          activeTab={activeTab}
          onTabChange={onTabChange}
          peopleSubTab={peopleSubTab}
          onPeopleSubTabChange={onPeopleSubTabChange}
          leaveSubTab={leaveSubTab}
          onLeaveSubTabChange={onLeaveSubTabChange}
          attendanceSubTab={attendanceSubTab}
          onAttendanceSubTabChange={onAttendanceSubTabChange}
          payrollSubTab={payrollSubTab}
          onPayrollSubTabChange={onPayrollSubTabChange}
          companySettingsSubTab={companySettingsSubTab}
          onCompanySettingsSubTabChange={onCompanySettingsSubTabChange}
        />
        
        <div className="space-y-2">
          {/* Main Navigation with submenus */}
          <SidebarNavigation 
            user={user}
            activeTab={activeTab}
            onTabChange={onTabChange}
            peopleSubTab={peopleSubTab}
            onPeopleSubTabChange={onPeopleSubTabChange}
            leaveSubTab={leaveSubTab}
            onLeaveSubTabChange={onLeaveSubTabChange}
            attendanceSubTab={attendanceSubTab}
            onAttendanceSubTabChange={onAttendanceSubTabChange}
            payrollSubTab={payrollSubTab}
            onPayrollSubTabChange={onPayrollSubTabChange}
          />

          {/* Admin Section */}
          <SidebarAdminSection
            user={user}
            activeTab={activeTab}
            onTabChange={onTabChange}
            onCompanySettingsSubTabChange={onCompanySettingsSubTabChange}
          >
            {/* Company Settings Submenu */}
            {activeTab === "company-settings" && companySettingsSubTab && onCompanySettingsSubTabChange && isAdmin && (
              <SidebarSubMenu
                type="company-settings"
                activeSubTab={companySettingsSubTab}
                onSubTabChange={onCompanySettingsSubTabChange}
                isAdmin={isAdmin}
              />
            )}
          </SidebarAdminSection>
        </div>
      </div>
    </aside>
  );
};
