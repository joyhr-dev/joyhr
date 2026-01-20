import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { UserCheck, Building2, Shield, Sparkles } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "react-router-dom";
import { AppUser } from "@/types/user";

interface AdminItem {
  id: string;
  label: string;
  icon: any;
  gradient: string;
  hoverGradient: string;
  shadowColor: string;
}

interface SidebarAdminSectionProps {
  user: AppUser;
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
  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';
  const isCompanyAdmin = user.role === 'company_admin' || user.role === 'system_admin';

  if (!isAdmin) return null;

  const adminItems: AdminItem[] = [
    { 
      id: "users", 
      label: t('nav.users'), 
      icon: UserCheck, 
      gradient: "from-cyan-500 to-blue-500",
      hoverGradient: "from-cyan-600 to-blue-600",
      shadowColor: "shadow-cyan-500/20"
    },
    { 
      id: "company-settings", 
      label: t('nav.company-settings'), 
      icon: Building2, 
      gradient: "from-violet-500 to-purple-500",
      hoverGradient: "from-violet-600 to-purple-600",
      shadowColor: "shadow-violet-500/20"
    }
  ];

  // Add system admin specific items
  if (user.role === 'system_admin') {
    adminItems.push(
      { 
        id: "system-management", 
        label: "System Management", 
        icon: Shield, 
        gradient: "from-red-500 to-pink-500",
        hoverGradient: "from-red-600 to-pink-600",
        shadowColor: "shadow-red-500/20"
      },
      { 
        id: "company-management", 
        label: "Company Management", 
        icon: Building2, 
        gradient: "from-orange-500 to-red-500",
        hoverGradient: "from-orange-600 to-red-600",
        shadowColor: "shadow-orange-500/20"
      }
    );
  }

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
            className="text-xs bg-gradient-to-r from-red-500 to-pink-500 text-white border-red-200/60 dark:border-red-700/50 shadow-lg"
          >
            <Sparkles className="w-3 h-3 mr-1" />
            {t('admin.access')}
          </Badge>
        </div>

        {/* Admin Dashboard moved to Settings - Only show for Company Admins */}
        {isCompanyAdmin && (
          <div className="mb-4">
            <Link to="/settings">
              <button className="w-full text-left p-3 rounded-xl transition-all duration-300 group relative overflow-hidden bg-gradient-to-r from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/20 hover:shadow-xl hover:scale-[1.02] transform">
                {/* Hover glow effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-300 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-xl"></div>
                
                <div className="relative z-10 flex items-center space-x-3">
                  <div className="p-2 bg-white/20 rounded-lg shadow-lg backdrop-blur-sm">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <span className="font-semibold text-sm text-white block">
                      Admin Dashboard
                    </span>
                    <span className="text-xs text-white/80">
                      Access via Settings
                    </span>
                  </div>
                </div>

                {/* Arrow indicator */}
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <div className="w-2 h-2 bg-white rounded-full shadow-lg"></div>
                </div>
              </button>
            </Link>
          </div>
        )}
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
                  "hover:shadow-lg hover:scale-[1.02] transform",
                  isActive
                    ? `bg-gradient-to-r ${item.gradient} shadow-lg ${item.shadowColor} scale-[1.02]`
                    : "bg-white/80 dark:bg-gray-800/50 backdrop-blur-sm hover:bg-white dark:hover:bg-gray-800/70"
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
                      "w-5 h-5 transition-colors duration-300",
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

              {children && React.isValidElement(children) && children.props.activeTab === item.id && children}
            </div>
          );
        })}
      </div>
    </>
  );
};
