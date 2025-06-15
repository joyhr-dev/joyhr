
import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Users, 
  DollarSign, 
  Calendar, 
  ClipboardList
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { SidebarSubMenu } from "./SidebarSubMenu";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface NavigationItem {
  id: string;
  label: string;
  icon: any;
  gradient: string;
  hoverGradient: string;
  shadowColor: string;
}

interface SidebarNavigationProps {
  user: User;
  activeTab: string;
  onTabChange: (tab: string) => void;
  peopleSubTab?: string;
  onPeopleSubTabChange?: (subTab: string) => void;
  leaveSubTab?: string;
  onLeaveSubTabChange?: (subTab: string) => void;
  attendanceSubTab?: string;
  onAttendanceSubTabChange?: (subTab: string) => void;
  payrollSubTab?: string;
  onPayrollSubTabChange?: (subTab: string) => void;
  children?: React.ReactNode;
}

export const SidebarNavigation = ({ 
  user, 
  activeTab, 
  onTabChange,
  peopleSubTab,
  onPeopleSubTabChange,
  leaveSubTab,
  onLeaveSubTabChange,
  attendanceSubTab,
  onAttendanceSubTabChange,
  payrollSubTab,
  onPayrollSubTabChange,
  children 
}: SidebarNavigationProps) => {
  const { t } = useLanguage();
  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin';

  const navItems: NavigationItem[] = [
    { 
      id: "dashboard", 
      label: t('nav.dashboard'), 
      icon: LayoutDashboard, 
      gradient: "from-blue-500 to-cyan-500",
      hoverGradient: "from-blue-600 to-cyan-600",
      shadowColor: "shadow-blue-500/20"
    },
    { 
      id: "people", 
      label: t('nav.people'), 
      icon: Users, 
      gradient: "from-emerald-500 to-teal-500",
      hoverGradient: "from-emerald-600 to-teal-600",
      shadowColor: "shadow-emerald-500/20"
    },
    { 
      id: "payroll", 
      label: t('nav.payroll'), 
      icon: DollarSign, 
      gradient: "from-amber-500 to-orange-500",
      hoverGradient: "from-amber-600 to-orange-600",
      shadowColor: "shadow-amber-500/20"
    },
    { 
      id: "attendance", 
      label: t('nav.attendance'), 
      icon: Calendar, 
      gradient: "from-purple-500 to-indigo-500",
      hoverGradient: "from-purple-600 to-indigo-600",
      shadowColor: "shadow-purple-500/20"
    },
    { 
      id: "leave", 
      label: t('nav.leave'), 
      icon: ClipboardList, 
      gradient: "from-rose-500 to-pink-500",
      hoverGradient: "from-rose-600 to-pink-600",
      shadowColor: "shadow-rose-500/20"
    }
  ];

  const handleNavClick = (itemId: string) => {
    onTabChange(itemId);
    
    // Reset sub-tabs when switching main tabs
    if (itemId === "people" && onPeopleSubTabChange) {
      onPeopleSubTabChange("overview");
    }
    if (itemId === "leave" && onLeaveSubTabChange) {
      onLeaveSubTabChange("dashboard");
    }
    if (itemId === "attendance" && onAttendanceSubTabChange) {
      onAttendanceSubTabChange("dashboard");
    }
    if (itemId === "payroll" && onPayrollSubTabChange) {
      onPayrollSubTabChange("dashboard");
    }
  };

  return (
    <div className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        
        return (
          <div key={item.id}>
            <button
              onClick={() => handleNavClick(item.id)}
              className={cn(
                "w-full text-left p-3 rounded-xl transition-all duration-300 group relative overflow-hidden",
                "hover:shadow-lg hover:scale-[1.02] transform",
                isActive
                  ? `bg-gradient-to-r ${item.gradient} shadow-lg ${item.shadowColor} scale-[1.02]`
                  : "bg-white/80 dark:bg-gray-800/50 backdrop-blur-sm hover:bg-white dark:hover:bg-gray-800/70 hover:shadow-md"
              )}
            >
              {/* Hover gradient effect */}
              {!isActive && (
                <div className={cn(
                  "absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-xl",
                  `bg-gradient-to-r ${item.gradient}`
                )}></div>
              )}
              
              <div className="relative z-10 flex items-center space-x-3">
                <div className={cn(
                  "p-2 rounded-lg transition-all duration-300",
                  isActive 
                    ? "bg-white/20 shadow-lg backdrop-blur-sm" 
                    : `bg-gradient-to-br ${item.gradient} opacity-90 group-hover:opacity-100 shadow-sm ${item.shadowColor}`
                )}>
                  <Icon className={cn(
                    "w-5 h-5 transition-all duration-300",
                    isActive 
                      ? "text-white" 
                      : "text-white"
                  )} />
                </div>
                <span className={cn(
                  "font-medium text-sm transition-colors duration-300",
                  isActive 
                    ? "text-white" 
                    : "text-slate-700 dark:text-slate-200 group-hover:text-slate-800 dark:group-hover:text-slate-100"
                )}>
                  {item.label}
                </span>
              </div>

              {/* Active indicator */}
              {isActive && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <div className="w-2 h-2 bg-white rounded-full shadow-lg animate-pulse"></div>
                </div>
              )}
            </button>

            {/* People Submenu */}
            {isActive && item.id === "people" && peopleSubTab && onPeopleSubTabChange && (
              <SidebarSubMenu
                type="people"
                activeSubTab={peopleSubTab}
                onSubTabChange={onPeopleSubTabChange}
                isAdmin={isAdmin}
              />
            )}

            {/* Payroll Submenu */}
            {isActive && item.id === "payroll" && payrollSubTab && onPayrollSubTabChange && (
              <SidebarSubMenu
                type="payroll"
                activeSubTab={payrollSubTab}
                onSubTabChange={onPayrollSubTabChange}
                isAdmin={isAdmin}
              />
            )}

            {/* Attendance Submenu */}
            {isActive && item.id === "attendance" && attendanceSubTab && onAttendanceSubTabChange && (
              <SidebarSubMenu
                type="attendance"
                activeSubTab={attendanceSubTab}
                onSubTabChange={onAttendanceSubTabChange}
                isAdmin={isAdmin}
              />
            )}

            {/* Leave Submenu */}
            {isActive && item.id === "leave" && leaveSubTab && onLeaveSubTabChange && (
              <SidebarSubMenu
                type="leave"
                activeSubTab={leaveSubTab}
                onSubTabChange={onLeaveSubTabChange}
                isAdmin={isAdmin}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
