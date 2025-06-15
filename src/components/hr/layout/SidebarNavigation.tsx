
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
  color: string;
}

interface SidebarNavigationProps {
  user: User;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onPeopleSubTabChange?: (subTab: string) => void;
  onLeaveSubTabChange?: (subTab: string) => void;
  children?: React.ReactNode;
}

export const SidebarNavigation = ({ 
  user, 
  activeTab, 
  onTabChange,
  onPeopleSubTabChange,
  onLeaveSubTabChange,
  children 
}: SidebarNavigationProps) => {
  const { t } = useLanguage();

  const navItems: NavigationItem[] = [
    { id: "dashboard", label: t('nav.dashboard'), icon: LayoutDashboard, color: "text-blue-600" },
    { id: "people", label: t('nav.people'), icon: Users, color: "text-green-600" },
    { id: "payroll", label: t('nav.payroll'), icon: DollarSign, color: "text-purple-600" },
    { id: "attendance", label: t('nav.attendance'), icon: Calendar, color: "text-orange-600" },
    { id: "leave", label: t('nav.leave'), icon: ClipboardList, color: "text-red-600" }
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
  };

  return (
    <div className="space-y-2">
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

            {children && React.isValidElement(children) && children.props.activeTab === item.id && children}
          </div>
        );
      })}
    </div>
  );
};
