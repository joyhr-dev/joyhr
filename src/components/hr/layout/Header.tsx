
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Building, Shield, User } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface HeaderProps {
  user: User;
}

export const Header = ({ user }: HeaderProps) => {
  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'company_admin':
        return <Building className="w-4 h-4" />;
      case 'hr_admin':
        return <Shield className="w-4 h-4" />;
      default:
        return <User className="w-4 h-4" />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'company_admin':
        return 'bg-purple-100 text-purple-800';
      case 'hr_admin':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">JH</span>
            </div>
            <h1 className="text-xl font-semibold text-gray-900">JOY HR Portal</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Badge className={getRoleBadgeColor(user.role)}>
              {getRoleIcon(user.role)}
              <span className="ml-1 capitalize">{user.role.replace('_', ' ')}</span>
            </Badge>
            <Avatar className="w-8 h-8">
              <AvatarImage src={user.avatar} />
              <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
            </Avatar>
            <div className="text-sm">
              <div className="font-medium text-gray-900">{user.name}</div>
              <div className="text-gray-500">{user.position}</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
