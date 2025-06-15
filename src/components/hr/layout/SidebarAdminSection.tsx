
import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { UserCheck, Building2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface AdminItem {
  id: string;
  label: string;
  icon: any;
  color: string;
  hoverColor: string;
}

interface SidebarAdminSectionProps {
  user: User;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onCompanySettingsSubTabChange?: (subTab: string) => void;
  children?: React.ReactNode;
}

export const SidebarAdminSection = ({ 
  user, 
  activeTab, 
  onTabChange,
  onCompanySettingsSubTabChange,
  children 
}: SidebarAdminSectionProps) => {
  const { t } = useLanguage();
  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin';

  if (!isAdmin) return null;

  const adminItems: AdminItem[] = [
    { 
      id: "users", 
      label: t('nav.users'), 
      icon: UserCheck, 
      color: "text-slate-600 dark:text-slate-400",
      hoverColor: "group-hover:text-slate-700 dark:group-hover:text-slate-300"
    },
    { 
      id: "company-settings", 
      label: t('nav.company-settings'), 
      icon: Building2, 
      color: "text-slate-600 dark:text-slate-400",
      hoverColor: "group-hover:text-slate-700 dark:group-hover:text-slate-300"
    }
  ];

  const handleAdminNavClick = (itemId: string) => {
    onTabChange(itemId);
    
    if (itemId === "company-settings" && onCompanySettingsSubTabChange) {
      onCompanySettingsSubTabChange("company-info");
    }
  };

  return (
    <>
      <div className="pt-6 mt-6 border-t border-gray-200/50 dark:border-gray-700/30">
        <div className="flex items-center space-x-2 px-3 py-2 mb-3">
          <Badge 
            variant="outline" 
            className="text-xs bg-slate-100/50 dark:bg-gray-800/50 text-slate-600 dark:text-slate-400 border-slate-200/60 dark:border-gray-700/50"
          >
            {t('admin.access')}
          </Badge>
        </div>
      </div>

      <div className="space-y-1">
        {adminItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <div key={item.id}>
              <button
                onClick={() => handleAdminNavClick(item.id)}
                className={cn(
                  "w-full text-left p-3 rounded-xl transition-all duration-300 group relative overflow-hidden",
                  "hover:shadow-md hover:scale-[1.02] transform",
                  isActive
                    ? "bg-white dark:bg-gray-800 shadow-lg border border-gray-200/60 dark:border-gray-700/50"
                    : "hover:bg-white/60 dark:hover:bg-gray-800/30 backdrop-blur-sm"
                )}
              >
                {/* Subtle gradient for active state */}
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-50/50 to-gray-50/30 dark:from-gray-700/30 dark:to-gray-800/50 rounded-xl"></div>
                )}
                
                {/* Hover glow effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-white/40 to-slate-50/40 dark:from-gray-700/20 dark:to-gray-600/20 rounded-xl"></div>
                
                <div className="relative z-10 flex items-center space-x-3">
                  <div className={cn(
                    "p-2 rounded-lg transition-all duration-300",
                    isActive 
                      ? "bg-slate-100 dark:bg-gray-700 shadow-sm" 
                      : "bg-gray-100/50 dark:bg-gray-700/30 group-hover:bg-slate-100 dark:group-hover:bg-gray-700"
                  )}>
                    <Icon className={cn(
                      "w-5 h-5 transition-colors duration-300",
                      isActive 
                        ? "text-slate-700 dark:text-slate-300" 
                        : item.color,
                      !isActive && item.hoverColor
                    )} />
                  </div>
                  <span className={cn(
                    "font-medium text-sm transition-colors duration-300",
                    isActive 
                      ? "text-slate-800 dark:text-slate-200" 
                      : "text-slate-600 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300"
                  )}>
                    {item.label}
                  </span>
                </div>

                {/* Active indicator */}
                {isActive && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <div className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full"></div>
                  </div>
                )}
              </button>

              {children && React.isValidElement(children) && children.props.activeTab === item.id && children}
            </div>
          );
        })}
      </div>
    </>
  );
};
