
import { useLanguage } from "@/contexts/LanguageContext";
import { SidebarNavigation } from "./SidebarNavigation";
import { SidebarSubMenu } from "./SidebarSubMenu";
import { SidebarAdminSection } from "./SidebarAdminSection";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface SidebarProps {
  user: User;
  activeTab: string;
  onTabChange: (tab: string) => void;
  peopleSubTab?: string;
  onPeopleSubTabChange?: (subTab: string) => void;
  companySettingsSubTab?: string;
  onCompanySettingsSubTabChange?: (subTab: string) => void;
  leaveSubTab?: string;
  onLeaveSubTabChange?: (subTab: string) => void;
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
  onLeaveSubTabChange 
}: SidebarProps) => {
  const { t } = useLanguage();
  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin';

  return (
    <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 h-screen overflow-y-auto">
      <div className="p-6">
        <div className="space-y-2">
          {/* Main Navigation */}
          <SidebarNavigation 
            user={user}
            activeTab={activeTab}
            onTabChange={onTabChange}
            onPeopleSubTabChange={onPeopleSubTabChange}
            onLeaveSubTabChange={onLeaveSubTabChange}
          >
            {/* People Submenu */}
            {activeTab === "people" && peopleSubTab && onPeopleSubTabChange && (
              <SidebarSubMenu
                type="people"
                activeSubTab={peopleSubTab}
                onSubTabChange={onPeopleSubTabChange}
              />
            )}

            {/* Leave Submenu */}
            {activeTab === "leave" && leaveSubTab && onLeaveSubTabChange && (
              <SidebarSubMenu
                type="leave"
                activeSubTab={leaveSubTab}
                onSubTabChange={onLeaveSubTabChange}
              />
            )}
          </SidebarNavigation>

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
