
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { 
  Building, 
  Users, 
  Clock, 
  Briefcase, 
  Settings, 
  FileText,
  Shield,
  Calendar
} from "lucide-react";

interface CompanySettingsNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const CompanySettingsNavigation = ({ activeTab, onTabChange }: CompanySettingsNavigationProps) => {
  const menuItems = [
    { id: "company-info", label: "Company Information", icon: Building },
    { id: "departments", label: "Departments", icon: Users },
    { id: "employee-types", label: "Employee Types", icon: Briefcase },
    { id: "grade-levels", label: "Grade Levels", icon: Shield },
    { id: "working-hours", label: "Working Hours", icon: Clock },
    { id: "leave-types", label: "Leave Types", icon: Calendar },
    { id: "policies", label: "Policies", icon: FileText },
    { id: "system-settings", label: "System Settings", icon: Settings }
  ];

  return (
    <div className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700">
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-4">Company Settings</h3>
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.id}
                variant="ghost"
                className={cn(
                  "w-full justify-start",
                  activeTab === item.id
                    ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                )}
                onClick={() => onTabChange(item.id)}
              >
                <Icon className="w-4 h-4 mr-2" />
                {item.label}
              </Button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
