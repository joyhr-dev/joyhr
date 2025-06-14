
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, 
  Calendar, 
  Settings, 
  Users,
  UserCheck,
  Calculator,
  Clock,
  ChevronDown,
  ChevronRight,
  Building
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface SidebarProps {
  user: User;
  activeTab: string;
  onTabChange: (value: string) => void;
  peopleSubTab?: string;
  onPeopleSubTabChange?: (subTab: string) => void;
}

export const Sidebar = ({ user, activeTab, onTabChange, peopleSubTab = "dashboard", onPeopleSubTabChange }: SidebarProps) => {
  const { t } = useLanguage();
  const [isPeopleExpanded, setIsPeopleExpanded] = useState(activeTab === "people");

  const handlePeopleClick = () => {
    setIsPeopleExpanded(!isPeopleExpanded);
    if (!isPeopleExpanded) {
      onTabChange("people");
    }
  };

  const handlePeopleSubTabClick = (subTab: string) => {
    onTabChange("people");
    onPeopleSubTabChange?.(subTab);
  };

  return (
    <nav className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 min-h-screen transition-colors">
      <div className="p-4">
        <Tabs value={activeTab} onValueChange={onTabChange} orientation="vertical" className="w-full">
          <TabsList className="grid grid-cols-1 w-full h-auto p-1 bg-gray-100 dark:bg-gray-800">
            <TabsTrigger 
              value="dashboard" 
              className="w-full justify-start data-[state=active]:bg-blue-100 data-[state=active]:text-blue-700 dark:data-[state=active]:bg-blue-900 dark:data-[state=active]:text-blue-300"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              {t('nav.dashboard')}
            </TabsTrigger>
            
            {/* People Management with Submenu */}
            <div className="space-y-1">
              <button
                onClick={handlePeopleClick}
                className={cn(
                  "w-full flex items-center justify-between p-2 text-sm font-medium transition-colors rounded-md",
                  "hover:bg-gray-100 dark:hover:bg-gray-700",
                  activeTab === "people"
                    ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                    : "text-gray-600 dark:text-gray-300"
                )}
              >
                <div className="flex items-center">
                  <UserCheck className="w-4 h-4 mr-2" />
                  {t('nav.people')}
                </div>
                {isPeopleExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
              
              {isPeopleExpanded && (
                <div className="ml-6 space-y-1">
                  <button
                    onClick={() => handlePeopleSubTabClick("dashboard")}
                    className={cn(
                      "w-full text-left p-2 text-sm transition-colors rounded-md",
                      "hover:bg-gray-100 dark:hover:bg-gray-700",
                      peopleSubTab === "dashboard"
                        ? "bg-green-50 text-green-600 dark:bg-green-900/50 dark:text-green-400"
                        : "text-gray-600 dark:text-gray-400"
                    )}
                  >
                    All Employees
                  </button>
                  <button
                    onClick={() => handlePeopleSubTabClick("onboarding")}
                    className={cn(
                      "w-full text-left p-2 text-sm transition-colors rounded-md",
                      "hover:bg-gray-100 dark:hover:bg-gray-700",
                      peopleSubTab === "onboarding"
                        ? "bg-green-50 text-green-600 dark:bg-green-900/50 dark:text-green-400"
                        : "text-gray-600 dark:text-gray-400"
                    )}
                  >
                    Add Employee
                  </button>
                </div>
              )}
            </div>

            <TabsTrigger 
              value="payroll" 
              className="w-full justify-start data-[state=active]:bg-purple-100 data-[state=active]:text-purple-700 dark:data-[state=active]:bg-purple-900 dark:data-[state=active]:text-purple-300"
            >
              <Calculator className="w-4 h-4 mr-2" />
              {t('nav.payroll')}
            </TabsTrigger>
            <TabsTrigger 
              value="attendance" 
              className="w-full justify-start data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-700 dark:data-[state=active]:bg-emerald-900 dark:data-[state=active]:text-emerald-300"
            >
              <Clock className="w-4 h-4 mr-2" />
              Attendance
            </TabsTrigger>
            <TabsTrigger 
              value="leave" 
              className="w-full justify-start data-[state=active]:bg-orange-100 data-[state=active]:text-orange-700 dark:data-[state=active]:bg-orange-900 dark:data-[state=active]:text-orange-300"
            >
              <Calendar className="w-4 h-4 mr-2" />
              {t('nav.leave')}
            </TabsTrigger>
            {(user.role === 'company_admin' || user.role === 'hr_admin') && (
              <>
                <TabsTrigger 
                  value="users" 
                  className="w-full justify-start data-[state=active]:bg-indigo-100 data-[state=active]:text-indigo-700 dark:data-[state=active]:bg-indigo-900 dark:data-[state=active]:text-indigo-300"
                >
                  <Users className="w-4 h-4 mr-2" />
                  {t('nav.users')}
                </TabsTrigger>
                <TabsTrigger 
                  value="company-settings" 
                  className="w-full justify-start data-[state=active]:bg-amber-100 data-[state=active]:text-amber-700 dark:data-[state=active]:bg-amber-900 dark:data-[state=active]:text-amber-300"
                >
                  <Building className="w-4 h-4 mr-2" />
                  Company Settings
                </TabsTrigger>
              </>
            )}
            <TabsTrigger 
              value="settings" 
              className="w-full justify-start data-[state=active]:bg-gray-100 data-[state=active]:text-gray-700 dark:data-[state=active]:bg-gray-700 dark:data-[state=active]:text-gray-300"
            >
              <Settings className="w-4 h-4 mr-2" />
              {t('nav.settings')}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </nav>
  );
};
