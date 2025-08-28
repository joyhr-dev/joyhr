import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { 
  BarChart3,
  Users,
  UserPlus,
  ClipboardList,
  Settings,
  FileText,
  Calendar,
  ClipboardCheck,
  Calculator
} from "lucide-react";

interface SubMenuItem {
  id: string;
  label: string;
  icon: any;
  color: string;
}

interface SidebarSubMenuProps {
  type: "people" | "leave" | "company-settings" | "attendance" | "payroll";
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
        const peopleItems = [
          { id: "overview", label: "Overview & Analytics", icon: BarChart3, color: "text-emerald-600" },
          { id: "directory", label: "Employee Directory", icon: Users, color: "text-teal-600" },
        ];
        if (isAdmin) {
          peopleItems.push(
            { id: "onboarding", label: "Add Employee", icon: UserPlus, color: "text-green-600" },
            { id: "groups", label: "Groups", icon: ClipboardList, color: "text-blue-600" }
          );
        }
        return peopleItems;
      case "leave":
        const leaveItems = [
          { id: "dashboard", label: "Dashboard", icon: BarChart3, color: "text-rose-600" },
          { id: "reports", label: "Reports", icon: FileText, color: "text-orange-600" }
        ];
        if (isAdmin) {
          leaveItems.splice(1, 0, 
            { id: "administration", label: "Administration", icon: ClipboardList, color: "text-pink-600" },
            { id: "configuration", label: "Configuration", icon: Settings, color: "text-red-600" },
          );
        }
        return leaveItems;
      case "attendance":
        const attendanceItems = [
          { id: "dashboard", label: "Dashboard", icon: BarChart3, color: "text-purple-600" },
          { id: "timesheets", label: "Timesheets", icon: Calendar, color: "text-indigo-600" },
          { id: "reports", label: "Reports", icon: FileText, color: "text-sky-600" }
        ];
        if (isAdmin) {
          attendanceItems.splice(2, 0, { id: "approvals", label: "Approvals", icon: ClipboardCheck, color: "text-blue-600" });
          attendanceItems.push({ id: "settings", label: "Settings", icon: Settings, color: "text-slate-600" });
        }
        return attendanceItems;
      case "payroll":
        const payrollItems = [
          { id: "dashboard", label: "Dashboard", icon: BarChart3, color: "text-amber-600" },
          { id: "payslips", label: "Payslips", icon: FileText, color: "text-red-600" },
          { id: "reports", label: "Reports", icon: FileText, color: "text-orange-600" },
        ];
        if (isAdmin) {
          payrollItems.splice(1, 0, { id: "processing", label: "Run Payroll", icon: Calculator, color: "text-orange-700" });
          payrollItems.push({ id: "settings", label: "Settings", icon: Settings, color: "text-slate-600" });
        }
        return payrollItems;
      case "company-settings":
        return isAdmin ? [
          { id: "company-info", label: "Company Info", icon: Settings, color: "text-violet-600" },
          { id: "departments", label: "Departments", icon: Users, color: "text-purple-600" },
          { id: "working-hours", label: "Working Hours", icon: Settings, color: "text-indigo-600" },
          { id: "manageable-lists", label: "Lists & Options", icon: FileText, color: "text-blue-600" }
        ] : [];
      default:
        return [];
    }
  };

  const items = getSubMenuItems();

  return (
    <div className="ml-6 mt-2 space-y-1 border-l-2 border-gradient-to-b from-gray-200/60 to-gray-300/40 dark:from-gray-700/40 dark:to-gray-600/30 pl-4">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeSubTab === item.id;
        
        return (
          <button
            key={item.id}
            onClick={() => onSubTabChange(item.id)}
            className={cn(
              "w-full text-left p-2.5 rounded-lg transition-all duration-300 group flex items-center space-x-3",
              "hover:scale-[1.01] transform hover:shadow-md",
              isActive
                ? "bg-white dark:bg-gray-700/60 shadow-lg border border-gray-200/60 dark:border-gray-600/50"
                : "hover:bg-white/70 dark:hover:bg-gray-700/40 backdrop-blur-sm"
            )}
          >
            <div className={cn(
              "p-1.5 rounded-md transition-all duration-300",
              isActive
                ? "bg-gray-100 dark:bg-gray-600 shadow-sm"
                : "bg-gray-50/80 dark:bg-gray-700/50 group-hover:bg-gray-100 dark:group-hover:bg-gray-600"
            )}>
              <Icon className={cn(
                "w-4 h-4 transition-colors duration-300",
                isActive 
                  ? item.color
                  : "text-gray-500 dark:text-gray-400 group-hover:" + item.color.replace('text-', 'text-')
              )} />
            </div>
            <span className={cn(
              "text-sm font-medium truncate transition-colors duration-300",
              isActive
                ? "text-slate-800 dark:text-slate-200"
                : "text-slate-600 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200"
            )}>
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
