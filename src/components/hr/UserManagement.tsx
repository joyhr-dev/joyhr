import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  Users, 
  UserPlus, 
  Edit, 
  Trash2, 
  Search, 
  Filter,
  Shield,
  Building,
  User,
  Settings,
  Eye,
  CheckCircle,
  XCircle,
  Save,
  Mail
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
  status: string;
  lastLogin: string;
}

interface UserManagementProps {
  user: User;
}

const permissions = [
  { id: "leave_view", name: "View Leave Requests", category: "Leave Management" },
  { id: "leave_approve", name: "Approve Leave Requests", category: "Leave Management" },
  { id: "leave_admin", name: "Administer Leave System", category: "Leave Management" },
  { id: "user_view", name: "View Users", category: "User Management" },
  { id: "user_edit", name: "Edit Users", category: "User Management" },
  { id: "user_admin", name: "Full User Administration", category: "User Management" },
  { id: "reports_view", name: "View Reports", category: "Reporting" },
  { id: "reports_generate", name: "Generate Reports", category: "Reporting" },
  { id: "system_admin", name: "System Administration", category: "System" }
];

export const UserManagement = ({ user }: UserManagementProps) => {
  const [activeTab, setActiveTab] = useState("users");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [approverEmployees, setApproverEmployees] = useState<any[]>([]);
  const [newUser, setNewUser] = useState({
    first_name: "",
    last_name: "",
    email: "",
    department: "",
    position: "",
    status: "active"
  });
  const { toast } = useToast();

  // Fetch users from Supabase
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*');

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        toast({
          title: "Error",
          description: "Failed to fetch users",
          variant: "destructive",
        });
        return;
      }

      // Get user roles
      const { data: rolesData, error: rolesError } = await supabase
        .from('user_roles')
        .select('*');

      if (rolesError) {
        console.error('Error fetching roles:', rolesError);
      }

      // Combine profiles with roles
      const usersWithRoles = profilesData?.map(profile => {
        const userRole = rolesData?.find(role => role.user_id === profile.id);
        return {
          id: profile.id,
          name: `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'No Name',
          email: profile.email,
          role: userRole?.role || 'employee',
          department: profile.department || 'General',
          position: profile.position || 'Employee',
          status: profile.status || 'active',
          lastLogin: 'Recently' // You might want to track this separately
        };
      }) || [];

      setUsers(usersWithRoles);
    } catch (error) {
      console.error('Error in fetchUsers:', error);
      toast({
        title: "Error",
        description: "Failed to fetch users",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Fetch employees for approver management
  const fetchApproverEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('id, full_name, email, department, position, manager_id, is_approver, approver_level')
        .order('full_name');

      if (error) {
        console.error('Error fetching employees for approvers:', error);
        toast({
          title: "Error",
          description: "Failed to fetch employees for approver management",
          variant: "destructive",
        });
        return;
      }

      setApproverEmployees(data || []);
    } catch (err) {
      console.error('Error in fetchApproverEmployees:', err);
      toast({
        title: "Error",
        description: "Failed to fetch employees for approver management",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchApproverEmployees();
  }, []);

  const handleApproverToggle = async (empId: string, isApprover: boolean) => {
    const { error } = await supabase
      .from('employees')
      .update({ is_approver: isApprover })
      .eq('id', empId);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update approver flag",
        variant: "destructive",
      });
      return;
    }

    setApproverEmployees(prev => prev.map(emp => emp.id === empId ? { ...emp, is_approver: isApprover } : emp));
    toast({ title: "Updated", description: "Approver flag saved." });
  };

  const handleApproverLevelChange = async (empId: string, level: string) => {
    const { error } = await supabase
      .from('employees')
      .update({ approver_level: level })
      .eq('id', empId);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update approver level",
        variant: "destructive",
      });
      return;
    }

    setApproverEmployees(prev => prev.map(emp => emp.id === empId ? { ...emp, approver_level: level } : emp));
    toast({ title: "Updated", description: "Approver level saved." });
  };

  const handleManagerChange = async (empId: string, managerId: string | null) => {
    const { error } = await supabase
      .from('employees')
      .update({ manager_id: managerId })
      .eq('id', empId);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update manager",
        variant: "destructive",
      });
      return;
    }

    setApproverEmployees(prev => prev.map(emp => emp.id === empId ? { ...emp, manager_id: managerId } : emp));
    toast({ title: "Updated", description: "Manager saved." });
  };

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

  const getStatusBadgeColor = (status: string) => {
    return status === 'active' 
      ? 'bg-green-100 text-green-800' 
      : 'bg-red-100 text-red-800';
  };

  const handleEditUser = (userToEdit: any) => {
    setEditingUser({ ...userToEdit });
    setIsEditDialogOpen(true);
  };

  const handleSaveUser = async () => {
    try {
      // Update profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          status: editingUser.status,
          department: editingUser.department,
          position: editingUser.position
        })
        .eq('id', editingUser.id);

      if (profileError) {
        console.error('Error updating profile:', profileError);
        toast({
          title: "Error",
          description: "Failed to update user profile",
          variant: "destructive",
        });
        return;
      }

      // Update role
      const { error: roleError } = await supabase
        .from('user_roles')
        .update({ role: editingUser.role })
        .eq('user_id', editingUser.id);

      if (roleError) {
        console.error('Error updating role:', roleError);
        toast({
          title: "Error",
          description: "Failed to update user role",
          variant: "destructive",
        });
        return;
      }

      setIsEditDialogOpen(false);
      setEditingUser(null);
      toast({
        title: "User Updated",
        description: `${editingUser.name}'s information has been updated`,
      });

      // Refresh the users list
      fetchUsers();
    } catch (error) {
      console.error('Error in handleSaveUser:', error);
      toast({
        title: "Error",
        description: "Failed to update user",
        variant: "destructive",
      });
    }
  };

  const sendSignupEmail = async (email: string, firstName: string, lastName: string) => {
    try {
      // Call the edge function to send signup email
      const { data, error } = await supabase.functions.invoke('send-signup-email', {
        body: {
          email: email,
          firstName: firstName,
          lastName: lastName
        }
      });

      if (error) {
        console.error('Error sending signup email:', error);
        toast({
          title: "Email Error",
          description: "Failed to send signup email",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Email Sent",
        description: `Signup link has been sent to ${email}`,
      });
      return true;
    } catch (error) {
      console.error('Error in sendSignupEmail:', error);
      toast({
        title: "Email Error",
        description: "Failed to send signup email",
        variant: "destructive",
      });
      return false;
    }
  };

  const handleAddUser = async () => {
    if (!newUser.first_name || !newUser.email || !newUser.department || !newUser.position) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      // Call the edge function to create the user and send the email
      const { data, error } = await supabase.functions.invoke('create-user', {
        body: {
          first_name: newUser.first_name,
          last_name: newUser.last_name,
          email: newUser.email,
          department: newUser.department,
          position: newUser.position,
          status: newUser.status
        }
      });

      if (error) {
        console.error('Error creating user:', error);
        toast({
          title: "Error",
          description: "Failed to create user",
          variant: "destructive",
        });
        return;
      }

      setNewUser({
        first_name: "",
        last_name: "",
        email: "",
        department: "",
        position: "",
        status: "active"
      });
      setIsAddDialogOpen(false);
      
      toast({
        title: "User Added",
        description: `${newUser.first_name} ${newUser.last_name} has been successfully added and a signup link has been sent`,
      });

      // Refresh the users list
      fetchUsers();
    } catch (error) {
      console.error('Error in handleAddUser:', error);
      toast({
        title: "Error",
        description: "Failed to add user",
        variant: "destructive",
      });
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (selectedDepartment === "all" || u.department === selectedDepartment)
  );

  const departments = Array.from(new Set(users.map(u => u.department)));

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-center items-center py-8">
          <div className="text-lg">Loading users...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
          <p className="text-gray-600">Manage users, roles, and permissions</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="w-4 h-4 mr-2" />
              Add New User
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add New User</DialogTitle>
              <DialogDescription>
                Enter the details for the new user. They will be added to the system and receive a signup link via email.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="new-first-name" className="text-right">
                  First Name *
                </Label>
                <Input
                  id="new-first-name"
                  value={newUser.first_name}
                  onChange={(e) => setNewUser({...newUser, first_name: e.target.value})}
                  className="col-span-3"
                  placeholder="John"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="new-last-name" className="text-right">
                  Last Name
                </Label>
                <Input
                  id="new-last-name"
                  value={newUser.last_name}
                  onChange={(e) => setNewUser({...newUser, last_name: e.target.value})}
                  className="col-span-3"
                  placeholder="Doe"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="new-email" className="text-right">
                  Email *
                </Label>
                <Input
                  id="new-email"
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  className="col-span-3"
                  placeholder="john.doe@company.com"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="new-department" className="text-right">
                  Department *
                </Label>
                <Input
                  id="new-department"
                  value={newUser.department}
                  onChange={(e) => setNewUser({...newUser, department: e.target.value})}
                  className="col-span-3"
                  placeholder="Engineering"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="new-position" className="text-right">
                  Position *
                </Label>
                <Input
                  id="new-position"
                  value={newUser.position}
                  onChange={(e) => setNewUser({...newUser, position: e.target.value})}
                  className="col-span-3"
                  placeholder="Software Developer"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="new-status" className="text-right">
                  Status
                </Label>
                <Select
                  value={newUser.status}
                  onValueChange={(value) => setNewUser({...newUser, status: value})}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddUser}>
                <Mail className="w-4 h-4 mr-2" />
                Add User & Send Invite
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-xl font-bold text-gray-900">{users.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Active Users</p>
                <p className="text-xl font-bold text-gray-900">
                  {users.filter(u => u.status === 'active').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Shield className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Admins</p>
                <p className="text-xl font-bold text-gray-900">
                  {users.filter(u => u.role.includes('admin')).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Building className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Departments</p>
                <p className="text-xl font-bold text-gray-900">{departments.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User Management Tabs */}
      <Card>
        <CardHeader>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="roles">Roles & Permissions</TabsTrigger>
              <TabsTrigger value="groups">Groups</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsContent value="users" className="mt-0">
              <div className="space-y-4">
                {/* Search and Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      {departments.map(dept => (
                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="outline">
                    <Filter className="w-4 h-4 mr-2" />
                    More Filters
                  </Button>
                </div>

                {/* Users Table */}
                <div className="border rounded-lg">
                  <div className="p-4 border-b bg-gray-50">
                    <div className="grid grid-cols-7 gap-4 text-sm font-medium text-gray-600">
                      <div>User</div>
                      <div>Role</div>
                      <div>Department</div>
                      <div>Position</div>
                      <div>Status</div>
                      <div>Last Login</div>
                      <div>Actions</div>
                    </div>
                  </div>
                  
                  <div className="divide-y">
                    {filteredUsers.map((u) => (
                      <div key={u.id} className="p-4 grid grid-cols-7 gap-4 items-center">
                        <div className="flex items-center space-x-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src="" />
                            <AvatarFallback>{u.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{u.name}</p>
                            <p className="text-sm text-gray-600">{u.email}</p>
                          </div>
                        </div>
                        <div>
                          <Badge className={getRoleBadgeColor(u.role)}>
                            {getRoleIcon(u.role)}
                            <span className="ml-1 capitalize">{u.role.replace('_', ' ')}</span>
                          </Badge>
                        </div>
                        <div className="text-sm">{u.department}</div>
                        <div className="text-sm">{u.position}</div>
                        <div>
                          <Badge className={getStatusBadgeColor(u.status)}>
                            {u.status === 'active' ? <CheckCircle className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
                            {u.status}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-600">{u.lastLogin}</div>
                        <div className="flex space-x-1">
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEditUser(u)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="roles" className="mt-0">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Role & Permission Management</h3>
                  <Button>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Create Role
                  </Button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Roles */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">System Roles</CardTitle>
                      <CardDescription>Predefined role templates</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <Building className="w-4 h-4 text-purple-600" />
                              <span className="font-medium">Company Admin</span>
                            </div>
                            <Badge className="bg-purple-100 text-purple-800">Full Access</Badge>
                          </div>
                          <p className="text-sm text-gray-600">Complete system administration rights</p>
                        </div>

                        <div className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <Shield className="w-4 h-4 text-blue-600" />
                              <span className="font-medium">HR Admin</span>
                            </div>
                            <Badge className="bg-blue-100 text-blue-800">HR Access</Badge>
                          </div>
                          <p className="text-sm text-gray-600">Human resources management rights</p>
                        </div>

                        <div className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <User className="w-4 h-4 text-gray-600" />
                              <span className="font-medium">Employee</span>
                            </div>
                            <Badge className="bg-gray-100 text-gray-800">Basic Access</Badge>
                          </div>
                          <p className="text-sm text-gray-600">Standard employee access</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Permissions */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Permission Matrix</CardTitle>
                      <CardDescription>Configure detailed permissions</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {Object.entries(
                          permissions.reduce((acc, perm) => {
                            if (!acc[perm.category]) acc[perm.category] = [];
                            acc[perm.category].push(perm);
                            return acc;
                          }, {} as Record<string, typeof permissions>)
                        ).map(([category, perms]) => (
                          <div key={category}>
                            <h4 className="font-medium text-sm text-gray-900 mb-2">{category}</h4>
                            <div className="space-y-2">
                              {perms.map(perm => (
                                <div key={perm.id} className="flex items-center justify-between">
                                  <Label htmlFor={perm.id} className="text-sm">{perm.name}</Label>
                                  <Switch id={perm.id} />
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Approver Management */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Approver Management (Hybrid)</CardTitle>
                    <CardDescription>Set managers, approver flags, and levels</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <div className="grid grid-cols-6 gap-4 text-sm font-medium text-gray-600 px-2 pb-3">
                        <div>Name</div>
                        <div>Department</div>
                        <div>Manager</div>
                        <div>Approver</div>
                        <div>Level</div>
                        <div>Position</div>
                      </div>
                      <div className="divide-y">
                        {approverEmployees.map(emp => (
                          <div key={emp.id} className="grid grid-cols-6 gap-4 items-center py-3 px-2">
                            <div className="flex flex-col">
                              <span className="font-medium">{emp.full_name || 'Unknown'}</span>
                              <span className="text-xs text-gray-500">{emp.email}</span>
                            </div>
                            <div className="text-sm text-gray-700">{emp.department || '—'}</div>
                            <div>
                              <Select
                                value={emp.manager_id || ''}
                                onValueChange={(value) => handleManagerChange(emp.id, value || null)}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select manager" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="">None</SelectItem>
                                  {approverEmployees
                                    .filter(m => m.id !== emp.id)
                                    .map(m => (
                                      <SelectItem key={m.id} value={m.id}>
                                        {m.full_name}
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={!!emp.is_approver}
                                onCheckedChange={(checked) => handleApproverToggle(emp.id, checked)}
                              />
                              <span className="text-sm">{emp.is_approver ? 'Yes' : 'No'}</span>
                            </div>
                            <div>
                              <Select
                                value={emp.approver_level || 'none'}
                                onValueChange={(value) => handleApproverLevelChange(emp.id, value)}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select level" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="none">None</SelectItem>
                                  <SelectItem value="team">Team</SelectItem>
                                  <SelectItem value="department">Department</SelectItem>
                                  <SelectItem value="company">Company</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="text-sm text-gray-700">{emp.position || '—'}</div>
                          </div>
                        ))}
                        {approverEmployees.length === 0 && (
                          <div className="text-sm text-gray-500 py-4 px-2">No employees found.</div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="groups" className="mt-0">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">User Groups</h3>
                  <Button>
                    <Users className="w-4 h-4 mr-2" />
                    Create Group
                  </Button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Department Groups</CardTitle>
                      <CardDescription>Organize users by department</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {departments.map(dept => (
                          <div key={dept} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <p className="font-medium">{dept}</p>
                              <p className="text-sm text-gray-600">
                                {users.filter(u => u.department === dept).length} members
                              </p>
                            </div>
                            <div className="flex space-x-1">
                              <Button variant="ghost" size="sm">
                                <Settings className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Custom Groups</CardTitle>
                      <CardDescription>Create custom user groups</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">Project Alpha Team</p>
                            <p className="text-sm text-gray-600">5 members</p>
                          </div>
                          <div className="flex space-x-1">
                            <Button variant="ghost" size="sm">
                              <Settings className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">Senior Management</p>
                            <p className="text-sm text-gray-600">3 members</p>
                          </div>
                          <div className="flex space-x-1">
                            <Button variant="ghost" size="sm">
                              <Settings className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit User Role</DialogTitle>
            <DialogDescription>
              Change the role and permissions for {editingUser?.name}
            </DialogDescription>
          </DialogHeader>
          {editingUser && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={editingUser.name}
                  className="col-span-3"
                  disabled
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">
                  Email
                </Label>
                <Input
                  id="email"
                  value={editingUser.email}
                  className="col-span-3"
                  disabled
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="role" className="text-right">
                  Role
                </Label>
                <Select
                  value={editingUser.role}
                  onValueChange={(value) => setEditingUser({...editingUser, role: value})}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="hr_admin">HR Admin</SelectItem>
                    <SelectItem value="company_admin">Company Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">
                  Status
                </Label>
                <Select
                  value={editingUser.status}
                  onValueChange={(value) => setEditingUser({...editingUser, status: value})}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="submit" onClick={handleSaveUser}>
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
