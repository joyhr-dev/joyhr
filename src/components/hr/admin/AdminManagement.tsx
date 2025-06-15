
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  Shield, 
  Users, 
  Plus, 
  Edit, 
  Trash2,
  UserCheck,
  Settings
} from "lucide-react";

interface AdminUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  created_at: string;
  last_login?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface AdminManagementProps {
  user: User;
}

type AdminRole = 'hr_admin' | 'company_admin';

export const AdminManagement = ({ user }: AdminManagementProps) => {
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPromoteDialogOpen, setIsPromoteDialogOpen] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminRole, setNewAdminRole] = useState<AdminRole>("hr_admin");
  const { toast } = useToast();

  const fetchAdminUsers = async () => {
    try {
      setIsLoading(true);
      console.log('Fetching admin users...');
      
      // First get all profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, email, first_name, last_name, created_at');

      if (profilesError) {
        throw profilesError;
      }

      // Then get user roles for admin users
      const { data: userRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role')
        .in('role', ['hr_admin', 'company_admin']);

      if (rolesError) {
        throw rolesError;
      }

      console.log('Profiles:', profiles);
      console.log('User roles:', userRoles);

      // Combine the data
      const adminProfiles = profiles?.filter(profile => 
        userRoles?.some(role => role.user_id === profile.id)
      ) || [];

      const transformedData: AdminUser[] = adminProfiles.map(profile => {
        const userRole = userRoles?.find(role => role.user_id === profile.id);
        return {
          id: profile.id,
          email: profile.email,
          first_name: profile.first_name || '',
          last_name: profile.last_name || '',
          role: userRole?.role || 'employee',
          created_at: profile.created_at
        };
      });

      console.log('Transformed admin users:', transformedData);
      setAdminUsers(transformedData);
    } catch (error: any) {
      console.error('Error fetching admin users:', error);
      toast({
        title: "Error",
        description: "Failed to load admin users",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePromoteUser = async () => {
    try {
      if (!newAdminEmail) {
        toast({
          title: "Missing Information",
          description: "Email is required",
          variant: "destructive",
        });
        return;
      }

      console.log('Promoting user:', newAdminEmail, 'to role:', newAdminRole);

      // Check if user exists in profiles
      const { data: existingUser, error: userError } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('email', newAdminEmail)
        .single();

      if (userError && userError.code !== 'PGRST116') {
        throw userError;
      }

      if (!existingUser) {
        toast({
          title: "User Not Found",
          description: "No user found with this email address. They need to sign up first.",
          variant: "destructive",
        });
        return;
      }

      // Check if user already has an admin role
      const { data: existingRole, error: roleError } = await supabase
        .from('user_roles')
        .select('id, role')
        .eq('user_id', existingUser.id)
        .in('role', ['hr_admin', 'company_admin'])
        .single();

      if (roleError && roleError.code !== 'PGRST116') {
        throw roleError;
      }

      if (existingRole) {
        toast({
          title: "User Already Admin",
          description: "This user already has an admin role",
          variant: "destructive",
        });
        return;
      }

      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) {
        throw new Error("User not authenticated");
      }

      // Update or insert the user role with proper typing
      const { error: updateError } = await supabase
        .from('user_roles')
        .upsert({
          user_id: existingUser.id,
          role: newAdminRole as AdminRole,
          assigned_by: currentUser.id
        });

      if (updateError) {
        throw updateError;
      }

      setNewAdminEmail("");
      setNewAdminRole("hr_admin");
      setIsPromoteDialogOpen(false);
      
      toast({
        title: "User Promoted",
        description: `${newAdminEmail} has been promoted to ${newAdminRole}`,
      });

      fetchAdminUsers();
    } catch (error: any) {
      console.error('Error promoting user:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to promote user to admin",
        variant: "destructive",
      });
    }
  };

  const handleDemoteUser = async (userId: string, userEmail: string) => {
    try {
      console.log('Demoting user:', userId, userEmail);

      // Update role to employee
      const { error } = await supabase
        .from('user_roles')
        .update({ role: 'employee' })
        .eq('user_id', userId);

      if (error) {
        throw error;
      }

      toast({
        title: "User Demoted",
        description: `${userEmail} has been demoted to employee`,
      });

      fetchAdminUsers();
    } catch (error: any) {
      console.error('Error demoting user:', error);
      toast({
        title: "Error",
        description: "Failed to demote user",
        variant: "destructive",
      });
    }
  };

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

  useEffect(() => {
    fetchAdminUsers();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Admin Management</h2>
          <p className="text-gray-600">Manage administrative users and their permissions</p>
        </div>
        <Dialog open={isPromoteDialogOpen} onOpenChange={setIsPromoteDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Promote User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Promote User to Admin</DialogTitle>
              <DialogDescription>
                Enter the email address of the user you want to promote to an admin role.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div>
                <Label htmlFor="admin-email">Email Address</Label>
                <Input
                  id="admin-email"
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="user@example.com"
                />
              </div>
              <div>
                <Label htmlFor="admin-role">Admin Role</Label>
                <Select value={newAdminRole} onValueChange={(value: AdminRole) => setNewAdminRole(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hr_admin">HR Admin</SelectItem>
                    <SelectItem value="company_admin">Company Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsPromoteDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handlePromoteUser}>
                Promote User
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Shield className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Admins</p>
                <p className="text-2xl font-bold text-gray-900">{adminUsers.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">HR Admins</p>
                <p className="text-2xl font-bold text-gray-900">
                  {adminUsers.filter(admin => admin.role === 'hr_admin').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <UserCheck className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Company Admins</p>
                <p className="text-2xl font-bold text-gray-900">
                  {adminUsers.filter(admin => admin.role === 'company_admin').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Admin Users List */}
      <Card>
        <CardHeader>
          <CardTitle>Administrative Users</CardTitle>
          <CardDescription>
            Users with administrative privileges in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {adminUsers.map((adminUser) => (
              <div key={adminUser.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Shield className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium">
                      {adminUser.first_name && adminUser.last_name
                        ? `${adminUser.first_name} ${adminUser.last_name}`
                        : adminUser.email}
                    </h4>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <span>{adminUser.email}</span>
                      <Badge className={getRoleBadgeColor(adminUser.role)}>
                        {formatRoleName(adminUser.role)}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button variant="ghost" size="sm">
                    <Settings className="w-4 h-4" />
                  </Button>
                  {user.role === 'company_admin' && adminUser.id !== user.id && (
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDemoteUser(adminUser.id, adminUser.email)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}

            {adminUsers.length === 0 && (
              <div className="text-center py-8">
                <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Admin Users</h3>
                <p className="text-gray-600 mb-4">
                  No administrative users found in the system.
                </p>
                <Button onClick={() => setIsPromoteDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Promote First Admin
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
