
import React from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { SidebarSubMenu } from "./SidebarSubMenu";
import { navItemConfig } from "./navConfig";
import { SidebarNavItem } from "./SidebarNavItem";
import { AppUser } from "@/types/user";

interface SidebarNavigationProps {
  user: AppUser;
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
}: SidebarNavigationProps) => {
  const { t } = useLanguage();
  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';

  const navItems = navItemConfig.map(item => ({
    ...item,
    label: t(item.labelKey),
  }));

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

  const subMenuMapping = {
    people: { subTab: peopleSubTab, handler: onPeopleSubTabChange, type: "people" as const },
    payroll: { subTab: payrollSubTab, handler: onPayrollSubTabChange, type: "payroll" as const },
    attendance: { subTab: attendanceSubTab, handler: onAttendanceSubTabChange, type: "attendance" as const },
    leave: { subTab: leaveSubTab, handler: onLeaveSubTabChange, type: "leave" as const },
  };

  return (
    <div className="space-y-1">
      {navItems.map((item) => {
        const isActive = activeTab === item.id;
        const subMenuConfig = subMenuMapping[item.id as keyof typeof subMenuMapping];
        
        return (
          <div key={item.id}>
            <SidebarNavItem
              item={item}
              isActive={isActive}
              onClick={handleNavClick}
            />

            {isActive && subMenuConfig && subMenuConfig.subTab && subMenuConfig.handler && (
              <SidebarSubMenu
                type={subMenuConfig.type}
                activeSubTab={subMenuConfig.subTab}
                onSubTabChange={subMenuConfig.handler}
                isAdmin={isAdmin}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
