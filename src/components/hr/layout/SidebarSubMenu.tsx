
import { Button } from "@/components/ui/button";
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
    <div className="ml-8 mt-2 space-y-1">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Button
            key={item.id}
            variant={activeSubTab === item.id ? "secondary" : "ghost"}
            size="sm"
            className="w-full justify-start text-sm"
            onClick={() => onSubTabChange(item.id)}
          >
            <Icon className="w-4 h-4 mr-2" />
            {item.label}
          </Button>
        );
      })}
    </div>
  );
};
