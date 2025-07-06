
import { useLanguage } from "@/contexts/LanguageContext";
import { SidebarNavigation } from "./SidebarNavigation";
import { SidebarSubMenu } from "./SidebarSubMenu";
import { SidebarAdminSection } from "./SidebarAdminSection";
import { CompanySelector } from "../company/CompanySelector";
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
  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin';

  return (
    <aside className="w-64 bg-gradient-to-b from-slate-50 to-gray-100/50 dark:from-gray-900 dark:to-gray-950 border-r border-gray-200/60 dark:border-gray-700/50 h-screen overflow-y-auto overflow-x-hidden relative backdrop-blur-sm scrollbar-hide">
      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;  /* Chrome, Safari and Opera */
        }
      `}</style>
      
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-slate-100/30 dark:from-gray-800/20 dark:to-gray-900/30 pointer-events-none"></div>
      
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-50/40 to-transparent dark:from-blue-950/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-indigo-50/40 to-transparent dark:from-indigo-950/20 rounded-full blur-2xl"></div>
      
      <div className="relative z-10 p-6">
        {/* Company Selector */}
        <div className="mb-6">
          <CompanySelector
            currentCompany={currentCompany}
            userCompanies={userCompanies}
            onCompanySwitch={onCompanySwitch}
          />
        </div>

        {/* User Profile Section */}
        <div className="mb-8 p-4 bg-white/70 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-700/30 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-slate-600 to-slate-700 dark:from-slate-500 dark:to-slate-600 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-white font-semibold text-sm">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                {user.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {user.department}
              </p>
            </div>
          </div>
        </div>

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
