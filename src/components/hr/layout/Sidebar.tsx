
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, 
  Calendar, 
  Settings, 
  Users,
  UserCheck,
  Calculator
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface SidebarProps {
  user: User;
  activeTab: string;
  onTabChange: (value: string) => void;
}

export const Sidebar = ({ user, activeTab, onTabChange }: SidebarProps) => {
  return (
    <nav className="w-64 bg-white border-r border-gray-200 min-h-screen">
      <div className="p-4">
        <Tabs value={activeTab} onValueChange={onTabChange} orientation="vertical" className="w-full">
          <TabsList className="grid grid-cols-1 w-full h-auto p-1 bg-gray-100">
            <TabsTrigger value="dashboard" className="w-full justify-start">
              <BarChart3 className="w-4 h-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="people" className="w-full justify-start">
              <UserCheck className="w-4 h-4 mr-2" />
              People Management
            </TabsTrigger>
            <TabsTrigger value="payroll" className="w-full justify-start">
              <Calculator className="w-4 h-4 mr-2" />
              Payroll Management
            </TabsTrigger>
            <TabsTrigger value="leave" className="w-full justify-start">
              <Calendar className="w-4 h-4 mr-2" />
              Leave Management
            </TabsTrigger>
            {(user.role === 'company_admin' || user.role === 'hr_admin') && (
              <TabsTrigger value="users" className="w-full justify-start">
                <Users className="w-4 h-4 mr-2" />
                User Management
              </TabsTrigger>
            )}
            <TabsTrigger value="settings" className="w-full justify-start">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </nav>
  );
};
