import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2,
  UserCheck,
  UserX,
  Mail
} from "lucide-react";

interface CompanyUser {
  id: string;
  company_id: string;
  user_id: string;
  role: string;
  is_active: boolean;
  joined_at: string;
  created_by: string;
  profiles?: {
    first_name: string;
    last_name: string;
    email: string;
  };
}

interface PendingInvitation {
  id: string;
  full_name: string;
  email: string;
}

interface CompanyUserManagementProps {
  companyId: string;
  companyName: string;
}

export const CompanyUserManagement = ({ companyId, companyName }: CompanyUserManagementProps) => {
  const [companyUsers, setCompanyUsers] = useState<CompanyUser[]>([]);
  const [pendingInvitations, setPendingInvitations] = useState<PendingInvitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState("employee");
  const { toast } = useToast();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      
      const { data: usersData, error: usersError } = await supabase
        .from('company_users')
        .select(`
          *,
          profiles:user_id (
            first_name,
            last_name,
            email
          )
        `)
        .eq('company_id', companyId)
        .eq('is_active', true);

      if (usersError) {
        throw usersError;
      }

      const transformedData: CompanyUser[] = (usersData || []).map(user => ({
        ...user,
        profiles: Array.isArray(user.profiles) ? user.profiles[0] : user.profiles
      }));

      setCompanyUsers(transformedData);

      // Fetch pending invitations
      const { data: invitationsData, error: invitesError } = await supabase
        .from('employees')
        .select('id, full_name, email')
        .eq('company_id', companyId)
        .eq('job_title', 'Invited');

      if (invitesError) {
        throw invitesError;
      }

      setPendingInvitations(invitationsData || []);

    } catch (error: any) {
      console.error('Error fetching company users:', error);
      toast({
        title: "Error",
        description: "Failed to load company users and invitations",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInviteUser = async () => {
    try {
      if (!newUserEmail) {
        toast({
          title: "Missing Information",
          description: "Email is required",
          variant: "destructive",
        });
        return;
      }

      // Check if user exists in auth.users
      const { data: existingUser, error: userError } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('email', newUserEmail)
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

      // Check if user is already in this company
      const { data: existingCompanyUser, error: companyUserError } = await supabase
        .from('company_users')
        .select('id')
        .eq('company_id', companyId)
        .eq('user_id', existingUser.id)
        .single();

      if (companyUserError && companyUserError.code !== 'PGRST116') {
        throw companyUserError;
      }

      if (existingCompanyUser) {
        toast({
          title: "User Already Added",
          description: "This user is already part of this company",
          variant: "destructive",
        });
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated");
      }

      // Add user to company
      const { error: insertError } = await supabase
        .from('company_users')
        .insert({
          company_id: companyId,
          user_id: existingUser.id,
          role: newUserRole,
          created_by: user.id
        });

      if (insertError) {
        throw insertError;
      }

      setNewUserEmail("");
      setNewUserRole("employee");
      setIsInviteDialogOpen(false);
      
      toast({
        title: "User Added",
        description: `${newUserEmail} has been added to ${companyName}`,
      });

      fetchData();
    } catch (error: any) {
      console.error('Error inviting user:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to add user to company",
        variant: "destructive",
      });
    }
  };

  const handleRemoveUser = async (userId: string, userEmail: string) => {
    try {
      const { error } = await supabase
        .from('company_users')
        .update({ is_active: false })
        .eq('company_id', companyId)
        .eq('user_id', userId);

      if (error) {
        throw error;
      }

      toast({
        title: "User Removed",
        description: `${userEmail} has been removed from ${companyName}`,
      });

      fetchData();
    } catch (error: any) {
      console.error('Error removing user:', error);
      toast({
        title: "Error",
        description: "Failed to remove user from company",
        variant: "destructive",
      });
    }
  };

  const handleRevokeInvitation = async (invitationId: string, email: string) => {
    try {
      const { error } = await supabase
        .from('employees')
        .delete()
        .eq('id', invitationId);

      if (error) {
        throw error;
      }

      toast({
        title: "Invitation Revoked",
        description: `The invitation for ${email} has been successfully revoked.`,
      });

      fetchData();
    } catch (error: any) {
      console.error('Error revoking invitation:', error);
      toast({
        title: "Error",
        description: "Failed to revoke invitation.",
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
    if (companyId) {
      fetchData();
    }
  }, [companyId]);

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
          <h3 className="text-lg font-semibold">Company Users</h3>
          <p className="text-gray-600">Manage users for {companyName}</p>
        </div>
        <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add User to {companyName}</DialogTitle>
              <DialogDescription>
                Enter the email address of the user you want to add to this company.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div>
                <Label htmlFor="user-email">Email Address</Label>
                <Input
                  id="user-email"
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="user@example.com"
                />
              </div>
              <div>
                <Label htmlFor="user-role">Role</Label>
                <Select value={newUserRole} onValueChange={setNewUserRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="hr_admin">HR Admin</SelectItem>
                    <SelectItem value="company_admin">Company Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleInviteUser}>
                Add User
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {companyUsers.map((companyUser) => (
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
                    onClick={() => handleRemoveUser(companyUser.user_id, companyUser.profiles?.email || 'user')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {pendingInvitations.length > 0 && (
          <div className="space-y-4 pt-6">
            <div>
              <h3 className="text-lg font-semibold">Pending Invitations</h3>
              <p className="text-gray-600">These employees have been invited but have not completed their registration.</p>
            </div>
            <div className="grid gap-4">
              {pendingInvitations.map((invite) => (
                <Card key={invite.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-orange-100 rounded-lg">
                          <Mail className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">
                            {invite.full_name}
                          </h4>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <Mail className="w-3 h-3" />
                            <span>{invite.email}</span>
                            <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                              Invited
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRevokeInvitation(invite.id, invite.email)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span className="sr-only">Revoke Invitation</span>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {companyUsers.length === 0 && pendingInvitations.length === 0 && (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Users</h3>
                <p className="text-gray-600 mb-4">
                  This company doesn't have any users or pending invitations yet.
                </p>
                <Button onClick={() => setIsInviteDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add First User
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
