import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  Users, 
  Shield, 
  UserCheck, 
  Building2, 
  Settings,
  AlertTriangle,
  CheckCircle,
  XCircle
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
  companyId: string | null;
}

interface RoleManagementProps {
  user: User;
}

// Role structure that matches the existing database enum
const ROLE_CONFIG = {
  employee: {
    label: "Employee",
    description: "Basic access - can view own data and submit requests",
    color: "bg-gray-500",
    icon: Users,
    permissions: ["View own profile", "Submit leave requests", "View attendance", "View payslips"]
  },
  hr_admin: {
    label: "HR Administrator",
    description: "HR-specific access - can manage HR functions and employee data",
    color: "bg-purple-500",
    icon: UserCheck,
    permissions: ["HR functions", "Employee management", "Leave management", "Payroll access"]
  },
  company_admin: {
    label: "Company Administrator",
    description: "Full company access - can manage company settings and users",
    color: "bg-blue-500",
    icon: Building2,
    permissions: ["Company settings", "User management", "HR functions", "Payroll access"]
  }
};

export const RoleManagement = ({ user }: RoleManagementProps) => {
  const { toast } = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [newRole, setNewRole] = useState<string>("employee");
  const [isUpdating, setIsUpdating] = useState(false);

  // Only system_admin can access this component
  if (user.role !== 'system_admin') {
    return (
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            <span>Access Denied</span>
          </CardTitle>
          <CardDescription>Only System Administrators can manage roles</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 dark:text-gray-400">
            You need System Administrator privileges to access role management.
          </p>
        </CardContent>
      </Card>
    );
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      // For system admin, we can directly fetch all profiles and roles
      // The new RLS policies should allow system admin to access all data
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, email, department, position')
        .limit(100); // Increased limit for system admin

      if (profilesError) {
        console.error('Profiles error:', profilesError);
        throw profilesError;
      }

      if (!profiles || profiles.length === 0) {
        setUsers([]);
        return;
      }

      // Get user roles for each profile
      const usersWithRoles = [];
      for (const profile of profiles) {
        try {
          const { data: userRole, error: roleError } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', profile.id)
            .single();

          if (!roleError && userRole) {
            // Include all users including system_admin for system admin users
            usersWithRoles.push({
              id: profile.id,
              name: `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Unknown User',
              email: profile.email || 'No email',
              role: userRole.role,
              department: profile.department || 'General',
              position: profile.position || 'Employee'
            });
          }
        } catch (error) {
          console.log(`Could not fetch role for user ${profile.id}:`, error);
          // Continue with other users
        }
      }

      console.log('Fetched users via profiles and user_roles:', usersWithRoles);
      setUsers(usersWithRoles);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Error",
        description: "Failed to fetch users. Please check your permission.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRoleUpdate = async () => {
    if (!selectedUser) return;

    try {
      setIsUpdating(true);
      
      const { error } = await supabase
        .from('user_roles')
        .update({ role: newRole })
        .eq('user_id', selectedUser.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Updated ${selectedUser.name}'s role to ${ROLE_CONFIG[newRole as keyof typeof ROLE_CONFIG]?.label}`,
      });

      // Refresh users list
      await fetchUsers();
      setSelectedUser(null);
      setNewRole("employee");
    } catch (error) {
      console.error('Error updating role:', error);
      toast({
        title: "Error",
        description: "Failed to update user role",
        variant: "destructive"
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const getRoleInfo = (role: string) => {
    return ROLE_CONFIG[role as keyof typeof ROLE_CONFIG] || ROLE_CONFIG.employee;
  };

  return (
    <div className="space-y-6">
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
                     <CardTitle className="flex items-center space-x-2">
             <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
             <span>Role Management</span>
           </CardTitle>
           <CardDescription>
             Manage user access levels. System Administrator role is managed separately. You can update user roles between Company Admin, HR Admin, and Employee. System Administrators are not shown in this list as they have special privileges.
           </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {Object.entries(ROLE_CONFIG).map(([key, role]) => {
              const Icon = role.icon;
              return (
                <Card key={key} className="border-2 border-gray-200 dark:border-gray-700">
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-2">
                      <Badge className={`${role.color} text-white`}>
                        <Icon className="w-3 h-3 mr-1" />
                        {role.label}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {role.description}
                    </p>
                    <ul className="text-xs space-y-1">
                      {role.permissions.map((permission, index) => (
                        <li key={index} className="flex items-center space-x-1">
                          <CheckCircle className="w-3 h-3 text-green-500" />
                          <span>{permission}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-green-600 dark:text-green-400" />
            <span>User Role Management</span>
          </CardTitle>
          <CardDescription>Update user roles and access levels</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
                     ) : users.length === 0 ? (
             <div className="text-center py-8">
               <p className="text-gray-500 dark:text-gray-400 mb-4">
                 No users found. This might be due to RLS policies or no users exist in the system.
               </p>
               <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">
                 Make sure you have proper system administrator privileges.
               </p>
               <div className="bg-yellow-50 dark:bg-yellow-950 p-4 rounded-lg">
                 <p className="text-sm text-yellow-800 dark:text-yellow-200">
                   <strong>Debug Info:</strong> The system_admin role exists but may not have proper RLS policies 
                   to access all profiles. This is a known limitation in the current database setup.
                 </p>
               </div>
             </div>
           ) : (
             <div className="space-y-4">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {users.map((userItem) => {
                  const roleInfo = getRoleInfo(userItem.role);
                  const Icon = roleInfo.icon;
                  return (
                    <Card 
                      key={userItem.id} 
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedUser?.id === userItem.id ? 'ring-2 ring-blue-500' : ''
                      }`}
                      onClick={() => setSelectedUser(userItem)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-sm">{userItem.name}</h4>
                          <Badge className={`${roleInfo.color} text-white text-xs`}>
                            <Icon className="w-3 h-3 mr-1" />
                            {roleInfo.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                          {userItem.email}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-300">
                          {userItem.position} • {userItem.department}
                        </p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {selectedUser && (
                <Card className="border-2 border-blue-200 dark:border-blue-800">
                  <CardHeader>
                    <CardTitle className="text-lg">Update Role for {selectedUser.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="new-role">New Role</Label>
                        <Select value={newRole} onValueChange={setNewRole}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                                                     <SelectContent>
                             {Object.entries(ROLE_CONFIG).map(([key, role]) => (
                              <SelectItem key={key} value={key}>
                                <div className="flex items-center space-x-2">
                                  <Badge className={`${role.color} text-white text-xs`}>
                                    {role.label}
                                  </Badge>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-end">
                        <Button 
                          onClick={handleRoleUpdate} 
                          disabled={isUpdating || newRole === selectedUser.role}
                          className="w-full"
                        >
                          {isUpdating ? 'Updating...' : 'Update Role'}
                        </Button>
                      </div>
                    </div>
                    
                    {newRole !== selectedUser.role && (
                      <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                        <p className="text-sm text-blue-800 dark:text-blue-200">
                          <strong>Current:</strong> {getRoleInfo(selectedUser.role).label} → 
                          <strong> New:</strong> {getRoleInfo(newRole).label}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
