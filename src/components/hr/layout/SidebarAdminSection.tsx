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
    { id: "users", label: t('nav.users'), icon: UserCheck, color: "text-indigo-600" },
    { id: "company-settings", label: t('nav.company-settings'), icon: Building2, color: "text-gray-600" }
  ];

  const handleAdminNavClick = (itemId: string) => {
    onTabChange(itemId);
    
    if (itemId === "company-settings" && onCompanySettingsSubTabChange) {
      onCompanySettingsSubTabChange("company-info");
    }
  };

  return (
    <>
      <div className="pt-4">
        <div className="flex items-center space-x-2 px-3 py-2">
          <Badge variant="outline" className="text-xs">
            {t('admin.access')}
          </Badge>
        </div>
      </div>

      <div className="space-y-2">
        {adminItems.map((item) => {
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
                onClick={() => handleAdminNavClick(item.id)}
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-blue-600 dark:text-blue-400" : item.color)} />
                <span>{item.label}</span>
              </Button>

              {children && React.isValidElement(children) && children.props.activeTab === item.id && children}
            </div>
          );
        })}
      </div>
    </>
  );
};
