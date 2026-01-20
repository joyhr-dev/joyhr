import React from 'react';
import { useDevAuth, DEV_USERS } from '@/contexts/DevAuthContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Users, ShieldCheck, UserCog, User as UserIcon } from 'lucide-react';

const getRoleIcon = (role: string) => {
  switch (role) {
    case 'system_admin':
      return <ShieldCheck className="h-3.5 w-3.5" />;
    case 'company_admin':
      return <UserCog className="h-3.5 w-3.5" />;
    case 'hr_admin':
      return <Users className="h-3.5 w-3.5" />;
    case 'employee':
      return <UserIcon className="h-3.5 w-3.5" />;
    default:
      return <UserIcon className="h-3.5 w-3.5" />;
  }
};

const getRoleBadgeColor = (role: string) => {
  switch (role) {
    case 'system_admin':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
    case 'company_admin':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
    case 'hr_admin':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    case 'employee':
      return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const UserSwitcher = () => {
  const { user, switchDevUser, availableDevUsers } = useDevAuth();

  if (!user) return null;

  return (
    <div className="flex items-center space-x-3 px-3 py-2 bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-400 dark:border-yellow-600 rounded-lg">
      <div className="flex items-center space-x-2">
        <Badge variant="outline" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 border-yellow-400">
          🚀 DEV MODE
        </Badge>
      </div>
      
      <div className="h-4 w-px bg-yellow-400" />
      
      <Select value={user.id} onValueChange={switchDevUser}>
        <SelectTrigger className="w-[240px] bg-white dark:bg-gray-800 border-yellow-400">
          <SelectValue>
            <div className="flex items-center space-x-2">
              {getRoleIcon(user.role)}
              <span className="font-medium">{user.first_name} {user.last_name}</span>
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {availableDevUsers.map((devUser) => (
            <SelectItem key={devUser.id} value={devUser.id}>
              <div className="flex items-center justify-between w-full space-x-3">
                <div className="flex items-center space-x-2">
                  {getRoleIcon(devUser.role)}
                  <span className="font-medium">
                    {devUser.first_name} {devUser.last_name}
                  </span>
                </div>
                <Badge className={getRoleBadgeColor(devUser.role)}>
                  {devUser.role.replace('_', ' ')}
                </Badge>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};






