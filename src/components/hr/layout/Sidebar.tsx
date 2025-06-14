
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Users, 
  DollarSign, 
  Clock, 
  Calendar,
  Settings,
  Building,
  UserCog,
  ChevronRight,
  ChevronDown
} from "lucide-react";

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
  onPeopleSubTabChange?: (tab: string) => void;
  companySettingsSubTab?: string;
  onCompanySettingsSubTabChange?: (tab: string) => void;
}

export const Sidebar = ({ 
  user, 
  activeTab, 
  onTabChange, 
  peopleSubTab = "dashboard",
  onPeopleSubTabChange,
  companySettingsSubTab = "company-info",
  onCompanySettingsSubTabChange
}: SidebarProps) => {
  const [isPeopleExpanded, setIsPeopleExpanded] = useState(activeTab === "people");
  const [isCompanySettingsExpanded, setIsCompanySettingsExpanded] = useState(activeTab === "company-settings");

  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin';

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { 
      id: "people", 
      label: "People", 
      icon: Users, 
      hasSubmenu: true,
      submenuItems: [
        { id: "dashboard", label: "Employee Directory" },
        { id: "onboarding", label: "Add Employee" }
      ]
    },
    { id: "payroll", label: "Payroll", icon: DollarSign },
    { id: "attendance", label: "Attendance", icon: Clock },
    { id: "leave", label: "Leave", icon: Calendar },
    ...(isAdmin ? [
      { id: "users", label: "User Management", icon: UserCog },
      { 
        id: "company-settings", 
        label: "Company Settings", 
        icon: Building,
        hasSubmenu: true,
        submenuItems: [
          { id: "company-info", label: "Company Information" },
          { id: "departments", label: "Departments" },
          { id: "employee-types", label: "Employee Types" },
          { id: "grade-levels", label: "Grade Levels" },
          { id: "working-hours", label: "Working Hours" },
          { id: "leave-types", label: "Leave Types" },
          { id: "policies", label: "Policies" },
          { id: "system-settings", label: "System Settings" }
        ]
      }
    ] : []),
    { id: "settings", label: "Settings", icon: Settings }
  ];

  const handleMenuClick = (itemId: string) => {
    if (itemId === "people") {
      setIsPeopleExpanded(!isPeopleExpanded);
      if (!isPeopleExpanded) {
        onTabChange(itemId);
      }
    } else if (itemId === "company-settings") {
      setIsCompanySettingsExpanded(!isCompanySettingsExpanded);
      if (!isCompanySettingsExpanded) {
        onTabChange(itemId);
      }
    } else {
      onTabChange(itemId);
      if (itemId !== "people") {
        setIsPeopleExpanded(false);
      }
      if (itemId !== "company-settings") {
        setIsCompanySettingsExpanded(false);
      }
    }
  };

  const handleSubmenuClick = (parentId: string, submenuId: string) => {
    if (parentId === "people") {
      onPeopleSubTabChange?.(submenuId);
      onTabChange("people");
    } else if (parentId === "company-settings") {
      onCompanySettingsSubTabChange?.(submenuId);
      onTabChange("company-settings");
    }
  };

  return (
    <div className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 h-screen">
      <ScrollArea className="h-full">
        <div className="p-4">
          <div className="mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">HR</span>
              </div>
              <div>
                <h2 className="font-semibold text-gray-900 dark:text-gray-100">HR Manager</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">Management System</p>
              </div>
            </div>
          </div>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const isExpanded = (item.id === "people" && isPeopleExpanded) || 
                               (item.id === "company-settings" && isCompanySettingsExpanded);
              
              return (
                <div key={item.id}>
                  <Button
                    variant="ghost"
                    className={cn(
                      "w-full justify-start group",
                      isActive
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                        : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    )}
                    onClick={() => handleMenuClick(item.id)}
                  >
                    <Icon className="w-4 h-4 mr-3" />
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.hasSubmenu && (
                      <div className="ml-auto">
                        {isExpanded && activeTab === item.id ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </div>
                    )}
                  </Button>

                  {/* Submenu for People */}
                  {item.id === "people" && item.hasSubmenu && isPeopleExpanded && activeTab === "people" && (
                    <div className="ml-7 mt-1 space-y-1">
                      {item.submenuItems?.map((submenu) => (
                        <Button
                          key={submenu.id}
                          variant="ghost"
                          size="sm"
                          className={cn(
                            "w-full justify-start text-sm",
                            peopleSubTab === submenu.id
                              ? "bg-blue-50 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400"
                              : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                          )}
                          onClick={() => handleSubmenuClick("people", submenu.id)}
                        >
                          {submenu.label}
                        </Button>
                      ))}
                    </div>
                  )}

                  {/* Submenu for Company Settings */}
                  {item.id === "company-settings" && item.hasSubmenu && isCompanySettingsExpanded && activeTab === "company-settings" && (
                    <div className="ml-7 mt-1 space-y-1">
                      {item.submenuItems?.map((submenu) => (
                        <Button
                          key={submenu.id}
                          variant="ghost"
                          size="sm"
                          className={cn(
                            "w-full justify-start text-sm",
                            companySettingsSubTab === submenu.id
                              ? "bg-blue-50 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400"
                              : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                          )}
                          onClick={() => handleSubmenuClick("company-settings", submenu.id)}
                        >
                          {submenu.label}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* User Role Badge */}
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Role</span>
              <Badge variant="secondary" className="text-xs">
                {user.role.replace('_', ' ').toUpperCase()}
              </Badge>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};
