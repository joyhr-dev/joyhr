
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Users, 
  DollarSign, 
  Calendar, 
  ClipboardList,
  Building2,
  UserCheck,
  BarChart3,
  UserPlus,
  Settings,
  FileText,
  Shield
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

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

  const navItems = [
    { id: "dashboard", label: t('nav.dashboard'), icon: LayoutDashboard, color: "text-blue-600" },
    { id: "people", label: t('nav.people'), icon: Users, color: "text-green-600" },
    { id: "payroll", label: t('nav.payroll'), icon: DollarSign, color: "text-purple-600" },
    { id: "attendance", label: t('nav.attendance'), icon: Calendar, color: "text-orange-600" },
    { id: "leave", label: t('nav.leave'), icon: ClipboardList, color: "text-red-600" }
  ];

  const adminItems = [
    { id: "users", label: t('nav.users'), icon: UserCheck, color: "text-indigo-600" },
    { id: "company-settings", label: t('nav.company-settings'), icon: Building2, color: "text-gray-600" }
  ];

  const handleNavClick = (itemId: string) => {
    onTabChange(itemId);
    
    // Reset sub-tabs when switching main tabs
    if (itemId === "people" && onPeopleSubTabChange) {
      onPeopleSubTabChange("overview");
    }
    if (itemId === "company-settings" && onCompanySettingsSubTabChange) {
      onCompanySettingsSubTabChange("company-info");
    }
    if (itemId === "leave" && onLeaveSubTabChange) {
      onLeaveSubTabChange("dashboard");
    }
  };

  return (
    <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 h-screen overflow-y-auto">
      <div className="p-6">
        <div className="space-y-2">
          {/* Main Navigation */}
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <div key={item.id}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start space-x-3",
                    isActive && "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300"
                  )}
                  onClick={() => handleNavClick(item.id)}
                >
                  <Icon className={cn("w-5 h-5", isActive ? "text-blue-600 dark:text-blue-400" : item.color)} />
                  <span>{item.label}</span>
                </Button>

                {/* People Submenu */}
                {item.id === "people" && isActive && (
                  <div className="ml-8 mt-2 space-y-1">
                    <Button
                      variant={peopleSubTab === "overview" ? "secondary" : "ghost"}
                      size="sm"
                      className="w-full justify-start text-sm"
                      onClick={() => onPeopleSubTabChange?.("overview")}
                    >
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Overview & Analytics
                    </Button>
                    <Button
                      variant={peopleSubTab === "directory" ? "secondary" : "ghost"}
                      size="sm"
                      className="w-full justify-start text-sm"
                      onClick={() => onPeopleSubTabChange?.("directory")}
                    >
                      <Users className="w-4 h-4 mr-2" />
                      Employee Directory
                    </Button>
                    <Button
                      variant={peopleSubTab === "onboarding" ? "secondary" : "ghost"}
                      size="sm"
                      className="w-full justify-start text-sm"
                      onClick={() => onPeopleSubTabChange?.("onboarding")}
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Add Employee
                    </Button>
                  </div>
                )}

                {/* Leave Submenu */}
                {item.id === "leave" && isActive && (
                  <div className="ml-8 mt-2 space-y-1">
                    <Button
                      variant={leaveSubTab === "dashboard" ? "secondary" : "ghost"}
                      size="sm"
                      className="w-full justify-start text-sm"
                      onClick={() => onLeaveSubTabChange?.("dashboard")}
                    >
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Dashboard
                    </Button>
                    <Button
                      variant={leaveSubTab === "administration" ? "secondary" : "ghost"}
                      size="sm"
                      className="w-full justify-start text-sm"
                      onClick={() => onLeaveSubTabChange?.("administration")}
                    >
                      <ClipboardList className="w-4 h-4 mr-2" />
                      Administration
                    </Button>
                    <Button
                      variant={leaveSubTab === "configuration" ? "secondary" : "ghost"}
                      size="sm"
                      className="w-full justify-start text-sm"
                      onClick={() => onLeaveSubTabChange?.("configuration")}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Configuration
                    </Button>
                    <Button
                      variant={leaveSubTab === "reports" ? "secondary" : "ghost"}
                      size="sm"
                      className="w-full justify-start text-sm"
                      onClick={() => onLeaveSubTabChange?.("reports")}
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      Reports
                    </Button>
                  </div>
                )}

                {/* Company Settings Submenu */}
                {item.id === "company-settings" && isActive && isAdmin && (
                  <div className="ml-8 mt-2 space-y-1">
                    <Button
                      variant={companySettingsSubTab === "company-info" ? "secondary" : "ghost"}
                      size="sm"
                      className="w-full justify-start text-sm"
                      onClick={() => onCompanySettingsSubTabChange?.("company-info")}
                    >
                      Company Info
                    </Button>
                    <Button
                      variant={companySettingsSubTab === "departments" ? "secondary" : "ghost"}
                      size="sm"
                      className="w-full justify-start text-sm"
                      onClick={() => onCompanySettingsSubTabChange?.("departments")}
                    >
                      Departments
                    </Button>
                    <Button
                      variant={companySettingsSubTab === "working-hours" ? "secondary" : "ghost"}
                      size="sm"
                      className="w-full justify-start text-sm"
                      onClick={() => onCompanySettingsSubTabChange?.("working-hours")}
                    >
                      Working Hours
                    </Button>
                    <Button
                      variant={companySettingsSubTab === "manageable-lists" ? "secondary" : "ghost"}
                      size="sm"
                      className="w-full justify-start text-sm"
                      onClick={() => onCompanySettingsSubTabChange?.("manageable-lists")}
                    >
                      Lists & Options
                    </Button>
                  </div>
                )}
              </div>
            );
          })}

          {/* Admin Section */}
          {isAdmin && (
            <>
              <div className="pt-4">
                <div className="flex items-center space-x-2 px-3 py-2">
                  <Badge variant="outline" className="text-xs">
                    {t('admin.access')}
                  </Badge>
                </div>
              </div>

              {adminItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                
                return (
                  <Button
                    key={item.id}
                    variant={isActive ? "secondary" : "ghost"}
                    className={cn(
                      "w-full justify-start space-x-3",
                      isActive && "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300"
                    )}
                    onClick={() => handleNavClick(item.id)}
                  >
                    <Icon className={cn("w-5 h-5", isActive ? "text-blue-600 dark:text-blue-400" : item.color)} />
                    <span>{item.label}</span>
                  </Button>
                );
              })}
            </>
          )}
        </div>
      </div>
    </aside>
  );
};
