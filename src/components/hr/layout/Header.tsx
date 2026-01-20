
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Bell, 
  Settings, 
  LogOut, 
  User, 
  Sun, 
  Moon, 
  Globe,
  HelpCircle,
  Building2,
  Phone,
  Mail,
  Calendar,
  ChevronDown
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useUnifiedAuth";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { useNotifications } from "@/contexts/NotificationsContext";
import { useNavigate } from "react-router-dom";
import { Company, UserCompanyAccess } from "@/types/company";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  department: string;
  position: string;
}

interface HeaderProps {
  user: User;
  currentCompany?: Company | null;
  userCompanies?: UserCompanyAccess[];
  onCompanySwitch?: (company: Company) => void;
}

export const Header = ({ user, currentCompany, userCompanies, onCompanySwitch }: HeaderProps) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { signOut } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
  };

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "zh" : "en");
  };

  const getDaysSinceCreated = (createdAt: string) => {
    const created = new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - created.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'company_admin':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'hr_admin':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'system_admin':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const formatRoleName = (role: string) => {
    switch (role) {
      case 'company_admin':
        return 'Company Admin';
      case 'hr_admin':
        return 'HR Admin';
      case 'system_admin':
        return 'System Admin';
      default:
        return 'Employee';
    }
  };

  return (
    <>
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200/60 dark:border-gray-700/50 shadow-sm backdrop-blur-sm relative z-40">
        <div className="flex items-center justify-between px-6 py-4">
          {/* Left - Company Selection */}
          {currentCompany && userCompanies && onCompanySwitch && (
            <div className="flex items-center space-x-3">
              {currentCompany.logo_url ? (
                <img 
                  src={currentCompany.logo_url} 
                  alt={`${currentCompany.name} logo`}
                  className="w-8 h-8 rounded-lg object-cover"
                />
              ) : (
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-300" />
                </div>
              )}
              
              {/* Clickable Company Name with Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <div className="text-left">
                      <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {currentCompany.name}
                      </h2>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {currentCompany.code}
                      </p>
                    </div>
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-64 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-2">
                      <p className="text-sm font-medium leading-none">{currentCompany.name}</p>
                      <p className="text-xs leading-none text-gray-500 dark:text-gray-400">
                        {currentCompany.code}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  
                  {/* Company List */}
                  {userCompanies.map((userCompany) => {
                    if (!userCompany.company) return null;
                    
                    const isActive = currentCompany.id === userCompany.company.id;
                    
                    return (
                      <DropdownMenuItem
                        key={userCompany.company.id}
                        className={`flex items-center justify-between ${isActive ? 'bg-blue-50 dark:bg-blue-950' : ''}`}
                        onClick={() => onCompanySwitch(userCompany.company!)}
                      >
                        <div className="flex flex-col">
                          <span className="font-medium">{userCompany.company.name}</span>
                          <span className="text-xs text-gray-500">{userCompany.company.code}</span>
                        </div>
                        <Badge className={getRoleBadgeColor(userCompany.role)}>
                          {formatRoleName(userCompany.role)}
                        </Badge>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          {/* Center - Branding (Clickable to go home) */}
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              className="flex items-center space-x-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              onClick={() => navigate('/')}
            >
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-sm">HR</span>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 bg-clip-text text-transparent">
                  HR Management
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Workforce Solutions
                </p>
              </div>
            </Button>
          </div>

          {/* Right Side Controls - Clean Profile Menu Only */}
          <div className="flex items-center space-x-4">
            {/* User Menu with Notification Badge */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative flex items-center space-x-3 px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <div className="text-right hidden md:block">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {user.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {user.department}
                    </p>
                  </div>
                  <div className="relative">
                    <Avatar className="w-8 h-8 border-2 border-gray-200 dark:border-gray-700">
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white text-sm font-semibold">
                        {user.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    {/* Notification Badge on Avatar */}
                    {unreadCount > 0 && (
                      <Badge 
                        className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center bg-red-500 text-white text-[10px] animate-pulse"
                      >
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </Badge>
                    )}
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs leading-none text-gray-500 dark:text-gray-400">
                      {user.email}
                    </p>
                    <p className="text-xs leading-none text-gray-500 dark:text-gray-400">
                      {user.position} • {user.department}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                
                {/* Notifications */}
                <DropdownMenuItem 
                  className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center">
                      <Bell className="w-4 h-4 mr-2" />
                      <span>Notifications</span>
                    </div>
                    {unreadCount > 0 && (
                      <Badge className="bg-red-500 text-white text-xs">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </Badge>
                    )}
                  </div>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                {/* Theme Toggle */}
                <DropdownMenuItem 
                  className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  onClick={toggleTheme}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center">
                      {theme === "light" ? (
                        <Moon className="w-4 h-4 mr-2" />
                      ) : (
                        <Sun className="w-4 h-4 mr-2" />
                      )}
                      <span>Theme</span>
                    </div>
                    <span className="text-xs text-gray-500 capitalize">{theme}</span>
                  </div>
                </DropdownMenuItem>

                {/* Language */}
                <DropdownMenuItem 
                  className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  onClick={toggleLanguage}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center">
                      <Globe className="w-4 h-4 mr-2" />
                      <span>Language</span>
                    </div>
                    <span className="text-xs text-gray-500 uppercase">{language}</span>
                  </div>
                </DropdownMenuItem>

                {/* Help */}
                <DropdownMenuItem 
                  className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <HelpCircle className="w-4 h-4 mr-2" />
                  <span>Help & Support</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem 
                  className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  onClick={() => navigate('/settings')}
                >
                  <User className="w-4 h-4 mr-2" />
                  {t('profile')}
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  onClick={() => navigate('/settings')}
                >
                  <Settings className="w-4 h-4 mr-2" />
                  {t('settings')}
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                
                <DropdownMenuItem 
                  onClick={handleSignOut}
                  className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  {t('logout')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Notification Center */}
      <NotificationCenter 
        isOpen={showNotifications} 
        onClose={() => setShowNotifications(false)} 
      />
    </>
  );
};
