
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { 
  BarChart3,
  Users,
  UserPlus,
  ClipboardList,
  Settings,
  FileText
} from "lucide-react";

interface SubMenuItem {
  id: string;
  label: string;
  icon: any;
}

interface SidebarSubMenuProps {
  type: "people" | "leave" | "company-settings";
  activeSubTab: string;
  onSubTabChange: (subTab: string) => void;
  isAdmin?: boolean;
}

export const SidebarSubMenu = ({ 
  type, 
  activeSubTab, 
  onSubTabChange, 
  isAdmin = false 
}: SidebarSubMenuProps) => {
  const getSubMenuItems = (): SubMenuItem[] => {
    switch (type) {
      case "people":
        return [
          { id: "overview", label: "Overview & Analytics", icon: BarChart3 },
          { id: "directory", label: "Employee Directory", icon: Users },
          { id: "onboarding", label: "Add Employee", icon: UserPlus }
        ];
      case "leave":
        return [
          { id: "dashboard", label: "Dashboard", icon: BarChart3 },
          { id: "administration", label: "Administration", icon: ClipboardList },
          { id: "configuration", label: "Configuration", icon: Settings },
          { id: "reports", label: "Reports", icon: FileText }
        ];
      case "company-settings":
        return isAdmin ? [
          { id: "company-info", label: "Company Info", icon: Settings },
          { id: "departments", label: "Departments", icon: Users },
          { id: "working-hours", label: "Working Hours", icon: Settings },
          { id: "manageable-lists", label: "Lists & Options", icon: FileText }
        ] : [];
      default:
        return [];
    }
  };

  const items = getSubMenuItems();

  return (
    <div className="ml-6 mt-2 space-y-1 border-l border-gray-200/40 dark:border-gray-700/30 pl-4">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeSubTab === item.id;
        
        return (
          <button
            key={item.id}
            onClick={() => onSubTabChange(item.id)}
            className={cn(
              "w-full text-left p-2 rounded-lg transition-all duration-200 group flex items-center space-x-2",
              "hover:scale-[1.01] transform",
              isActive
                ? "bg-slate-100 dark:bg-gray-700/50 text-slate-700 dark:text-slate-300 shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-gray-700/30"
            )}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm font-medium truncate">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};
