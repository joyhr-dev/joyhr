
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Mail, Edit, Trash2 } from "lucide-react";
import { CompanyUser } from "./types";

interface UserListProps {
  users: CompanyUser[];
  onRemoveUser: (userId: string, userEmail: string) => void;
}

const getRoleBadgeColor = (role: string) => {
  switch (role) {
    case 'company_admin':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
    case 'hr_admin':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
  }
};

const formatRoleName = (role: string) => {
  switch (role) {
    case 'company_admin':
      return 'Company Admin';
    case 'hr_admin':
      return 'HR Admin';
    default:
      return 'Employee';
  }
};

export const UserList = ({ users, onRemoveUser }: UserListProps) => {
  return (
    <div className="grid gap-4">
      {users.map((companyUser) => (
        <Card key={companyUser.id}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-medium">
                    {companyUser.profiles?.first_name && companyUser.profiles?.last_name
                      ? `${companyUser.profiles.first_name} ${companyUser.profiles.last_name}`
                      : companyUser.profiles?.email || 'Unknown User'}
                  </h4>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Mail className="w-3 h-3" />
                    <span>{companyUser.profiles?.email}</span>
                    <Badge className={getRoleBadgeColor(companyUser.role)}>
                      {formatRoleName(companyUser.role)}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button variant="ghost" size="sm">
                  <Edit className="w-4 h-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => onRemoveUser(companyUser.user_id, companyUser.profiles?.email || 'user')}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
