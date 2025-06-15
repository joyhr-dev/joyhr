
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Building2,
  Users,
  Shield,
  ArrowLeft,
  Sparkles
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
      description: "System overview and analytics",
      color: "from-blue-500 to-cyan-500"
    },
    {
      id: "company-management",
      label: "Company Management", 
      icon: Building2,
      description: "Create and manage companies",
      color: "from-purple-500 to-pink-500"
    },
    {
      id: "individual-management",
      label: "Individual Management",
      icon: Users,
      description: "Manage individual users",
      color: "from-green-500 to-emerald-500"
    },
    {
      id: "admin-management",
      label: "Admin Management",
      icon: Shield,
      description: "Manage admin users and permissions",
      color: "from-red-500 to-orange-500"
    }
  ];

  return (
    <aside className="w-72 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-r border-gray-200/50 dark:border-gray-700/50 min-h-screen shadow-2xl relative overflow-hidden">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-indigo-50/30 to-purple-50/50 dark:from-blue-950/20 dark:via-indigo-950/10 dark:to-purple-950/20"></div>
      <div className="absolute top-0 -left-4 w-24 h-24 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-xl animate-pulse"></div>
      <div className="absolute bottom-0 -right-4 w-32 h-32 bg-gradient-to-r from-pink-400/20 to-red-400/20 rounded-full blur-xl animate-pulse delay-1000"></div>
      
      <div className="relative z-10 p-8">
        {/* Admin Badge */}
        <div className="flex items-center space-x-3 mb-8 p-4 bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl shadow-lg transform hover:scale-105 transition-all duration-300">
          <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div className="flex flex-col">
            <Badge className="bg-white/20 text-white text-xs font-semibold backdrop-blur-sm border-white/30">
              <Sparkles className="w-3 h-3 mr-1" />
              {user.role === 'company_admin' ? 'Company Admin' : 'HR Admin'}
            </Badge>
            <span className="text-white/80 text-xs mt-1">Administrative Access</span>
          </div>
        </div>

        {/* Back to Regular App */}
        <Link to="/app" className="mb-8 block">
          <Button 
            variant="outline" 
            className="w-full justify-start bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-gray-200/50 hover:bg-white/80 hover:shadow-lg transform hover:scale-105 transition-all duration-300 group"
          >
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
            <span className="font-medium">Back to HR App</span>
          </Button>
        </Link>

        {/* Navigation */}
        <nav className="space-y-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={cn(
                  "w-full text-left p-4 rounded-2xl transition-all duration-300 group relative overflow-hidden",
                  "hover:shadow-xl hover:scale-105 transform",
                  isActive
                    ? "bg-gradient-to-r shadow-2xl scale-105"
                    : "bg-white/60 dark:bg-gray-800/40 backdrop-blur-sm hover:bg-white/80 dark:hover:bg-gray-700/60"
                )}
                style={isActive ? {
                  backgroundImage: `linear-gradient(135deg, var(--tw-gradient-stops))`,
                  '--tw-gradient-from': item.color.split(' ')[0].replace('from-', ''),
                  '--tw-gradient-to': item.color.split(' ')[1].replace('to-', ''),
                } : {}}
              >
                {/* Animated background for active item */}
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-r opacity-90" style={{
                    backgroundImage: `linear-gradient(135deg, ${item.color.replace('from-', '').replace('to-', ', ')})`
                  }}></div>
                )}
                
                {/* Hover glow effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 bg-gradient-to-r from-white to-blue-100 rounded-2xl"></div>
                
                <div className="relative z-10 flex items-start space-x-4">
                  <div className={cn(
                    "p-3 rounded-xl transition-all duration-300",
                    isActive 
                      ? "bg-white/20 shadow-lg" 
                      : "bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 group-hover:shadow-md"
                  )}>
                    <Icon className={cn(
                      "w-6 h-6 transition-all duration-300",
                      isActive 
                        ? "text-white" 
                        : "text-gray-600 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400"
                    )} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn(
                      "font-semibold text-sm transition-colors duration-300",
                      isActive 
                        ? "text-white" 
                        : "text-gray-900 dark:text-gray-100"
                    )}>
                      {item.label}
                    </p>
                    <p className={cn(
                      "text-xs mt-1 transition-colors duration-300",
                      isActive 
                        ? "text-white/80" 
                        : "text-gray-500 dark:text-gray-400"
                    )}>
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Active indicator */}
                {isActive && (
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Info */}
        <div className="mt-8 p-4 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 rounded-2xl shadow-lg backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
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
        </div>
      </div>
    </aside>
  );
};
