
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Building2,
  Users,
  Shield,
  ArrowLeft
} from "lucide-react";
import { Link } from "react-router-dom";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface AdminSidebarProps {
  user: User;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const AdminSidebar = ({ user, activeTab, onTabChange }: AdminSidebarProps) => {
  const menuItems = [
    {
      id: "dashboard",
      label: "Admin Dashboard",
      icon: LayoutDashboard,
      description: "System overview and analytics"
    },
    {
      id: "company-management",
      label: "Company Management", 
      icon: Building2,
      description: "Create and manage companies"
    },
    {
      id: "individual-management",
      label: "Individual Management",
      icon: Users,
      description: "Manage individual users"
    },
    {
      id: "admin-management",
      label: "Admin Management",
      icon: Shield,
      description: "Manage admin users and permissions"
    }
  ];

  return (
    <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 min-h-screen">
      <div className="p-6">
        {/* Admin Badge */}
        <div className="flex items-center space-x-2 mb-6">
          <Shield className="w-5 h-5 text-red-600" />
          <Badge className="bg-red-100 text-red-800 text-xs">
            {user.role === 'company_admin' ? 'Company Admin' : 'HR Admin'}
          </Badge>
        </div>

        {/* Back to Regular App */}
        <Link to="/app" className="mb-6 block">
          <Button variant="outline" className="w-full justify-start">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to HR App
          </Button>
        </Link>

        {/* Navigation */}
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={cn(
                  "w-full text-left p-3 rounded-lg transition-colors",
                  "hover:bg-gray-100 dark:hover:bg-gray-700",
                  activeTab === item.id
                    ? "bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-600 text-blue-700 dark:text-blue-300"
                    : "text-gray-600 dark:text-gray-300"
                )}
              >
                <div className="flex items-start space-x-3">
                  <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{item.label}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* User Info */}
        <div className="mt-8 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
            {user.name}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
            {user.email}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {user.department}
          </p>
        </div>
      </div>
    </aside>
  );
};
