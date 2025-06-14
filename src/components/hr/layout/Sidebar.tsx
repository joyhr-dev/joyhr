
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, 
  Calendar, 
  Settings, 
  Users,
  UserCheck,
  Calculator,
  Clock
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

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
}

export const Sidebar = ({ user, activeTab, onTabChange }: SidebarProps) => {
  const { t } = useLanguage();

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
            <TabsTrigger 
              value="people" 
              className="w-full justify-start data-[state=active]:bg-green-100 data-[state=active]:text-green-700 dark:data-[state=active]:bg-green-900 dark:data-[state=active]:text-green-300"
            >
              <UserCheck className="w-4 h-4 mr-2" />
              {t('nav.people')}
            </TabsTrigger>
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
              <TabsTrigger 
                value="users" 
                className="w-full justify-start data-[state=active]:bg-indigo-100 data-[state=active]:text-indigo-700 dark:data-[state=active]:bg-indigo-900 dark:data-[state=active]:text-indigo-300"
              >
                <Users className="w-4 h-4 mr-2" />
                {t('nav.users')}
              </TabsTrigger>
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
