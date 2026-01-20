import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Company, UserCompanyAccess } from "@/types/company";
import { supabase } from "@/integrations/supabase/client";
import { 
  Building2, 
  Plus, 
  Edit, 
  Settings, 
  Users, 
  Eye,
  Trash2
} from "lucide-react";

interface CompanyManagementProps {
  userCompanies: UserCompanyAccess[];
  onRefresh: () => void;
  onCompanySelect?: (companyId: string) => void;
}

export const CompanyManagement = ({ userCompanies, onRefresh, onCompanySelect }: CompanyManagementProps) => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [newCompany, setNewCompany] = useState({
    name: "",
    code: "",
    description: "",
    address: "",
    city: "",
    state: "",
    postcode: "",
    country: "Malaysia",
    phone: "",
    email: "",
    website: "",
    registration_number: "",
    tax_number: ""
  });
  const { toast } = useToast();

  const handleCreateCompany = async () => {
    try {
      if (!newCompany.name || !newCompany.code) {
        toast({
          title: "Missing Information",
          description: "Company name and code are required",
          variant: "destructive",
        });
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated");
      }

      // Create company
      const { data: company, error: companyError } = await supabase
        .from('companies')
        .insert({
          ...newCompany,
          created_by: user.id
        })
        .select()
        .single();

      if (companyError) {
        throw companyError;
      }

      // Add user as company admin
      const { error: userCompanyError } = await supabase
        .from('company_users')
        .insert({
          company_id: company.id,
          user_id: user.id,
          role: 'company_admin',
          created_by: user.id
        });

      if (userCompanyError) {
        throw userCompanyError;
      }

      setNewCompany({
        name: "",
        code: "",
        description: "",
        address: "",
        city: "",
        state: "",
        postcode: "",
        country: "Malaysia",
        phone: "",
        email: "",
        website: "",
        registration_number: "",
        tax_number: ""
      });
      setIsCreateDialogOpen(false);
      
      toast({
        title: "Company Created",
        description: `${newCompany.name} has been successfully created`,
      });

      onRefresh();
    } catch (error: any) {
      console.error('Error creating company:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create company",
        variant: "destructive",
      });
    }
  };

  const handleEditCompany = async () => {
    try {
      if (!editingCompany) return;

      const { error } = await supabase
        .from('companies')
        .update({
          name: editingCompany.name,
          description: editingCompany.description,
          address: editingCompany.address,
          city: editingCompany.city,
          state: editingCompany.state,
          postcode: editingCompany.postcode,
          country: editingCompany.country,
          phone: editingCompany.phone,
          email: editingCompany.email,
          website: editingCompany.website,
          registration_number: editingCompany.registration_number,
          tax_number: editingCompany.tax_number
        })
        .eq('id', editingCompany.id);

      if (error) {
        throw error;
      }

      setIsEditDialogOpen(false);
      setEditingCompany(null);
      
      toast({
        title: "Company Updated",
        description: `${editingCompany.name} has been successfully updated`,
      });

      onRefresh();
    } catch (error: any) {
      console.error('Error updating company:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update company",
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
        return 'Admin';
      case 'hr_admin':
        return 'HR';
      default:
        return 'Employee';
    }
  };

  const canManageCompany = (role: string) => {
    return role === 'company_admin' || role === 'hr_admin' || role === 'system_admin';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Company Management</h3>
          <p className="text-gray-600">Manage companies you have access to</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Company
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create New Company</DialogTitle>
              <DialogDescription>
                Enter the details for the new company. You will be assigned as the company administrator.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="company-name">Company Name *</Label>
                  <Input
                    id="company-name"
                    value={newCompany.name}
                    onChange={(e) => setNewCompany({...newCompany, name: e.target.value})}
                    placeholder="ABC Corporation"
                  />
                </div>
                <div>
                  <Label htmlFor="company-code">Company Code *</Label>
                  <Input
                    id="company-code"
                    value={newCompany.code}
                    onChange={(e) => setNewCompany({...newCompany, code: e.target.value})}
                    placeholder="ABC"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newCompany.description}
                  onChange={(e) => setNewCompany({...newCompany, description: e.target.value})}
                  placeholder="Brief description of the company"
                />
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={newCompany.address}
                  onChange={(e) => setNewCompany({...newCompany, address: e.target.value})}
                  placeholder="Street address"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={newCompany.city}
                    onChange={(e) => setNewCompany({...newCompany, city: e.target.value})}
                    placeholder="City"
                  />
                </div>
                <div>
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={newCompany.state}
                    onChange={(e) => setNewCompany({...newCompany, state: e.target.value})}
                    placeholder="State"
                  />
                </div>
                <div>
                  <Label htmlFor="postcode">Postcode</Label>
                  <Input
                    id="postcode"
                    value={newCompany.postcode}
                    onChange={(e) => setNewCompany({...newCompany, postcode: e.target.value})}
                    placeholder="12345"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={newCompany.phone}
                    onChange={(e) => setNewCompany({...newCompany, phone: e.target.value})}
                    placeholder="+60 3-1234 5678"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newCompany.email}
                    onChange={(e) => setNewCompany({...newCompany, email: e.target.value})}
                    placeholder="info@company.com"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="registration">Registration Number</Label>
                  <Input
                    id="registration"
                    value={newCompany.registration_number}
                    onChange={(e) => setNewCompany({...newCompany, registration_number: e.target.value})}
                    placeholder="123456-A"
                  />
                </div>
                <div>
                  <Label htmlFor="tax">Tax Number</Label>
                  <Input
                    id="tax"
                    value={newCompany.tax_number}
                    onChange={(e) => setNewCompany({...newCompany, tax_number: e.target.value})}
                    placeholder="T12345678901"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateCompany}>
                Create Company
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {userCompanies.map((userCompany) => {
          if (!userCompany.company) return null;
          
          const company = userCompany.company;
          const canManage = canManageCompany(userCompany.role);
          
          return (
            <Card key={company.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Building2 className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{company.name}</CardTitle>
                      <CardDescription className="flex items-center space-x-2">
                        <span>Code: {company.code}</span>
                        <Badge className={getRoleBadgeColor(userCompany.role)}>
                          {formatRoleName(userCompany.role)}
                        </Badge>
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                    {canManage && (
                      <>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => {
                            setEditingCompany(company);
                            setIsEditDialogOpen(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => onCompanySelect?.(company.id)}
                        >
                          <Users className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Settings className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardHeader>
              {company.description && (
                <CardContent>
                  <p className="text-gray-600">{company.description}</p>
                  {(company.address || company.phone || company.email) && (
                    <div className="mt-4 space-y-1 text-sm text-gray-500">
                      {company.address && (
                        <p>{company.address}, {company.city} {company.postcode} {company.state}</p>
                      )}
                      {company.phone && <p>Phone: {company.phone}</p>}
                      {company.email && <p>Email: {company.email}</p>}
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      {/* Edit Company Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Company</DialogTitle>
            <DialogDescription>
              Update the company information.
            </DialogDescription>
          </DialogHeader>
          {editingCompany && (
            <div className="grid gap-4 py-4 max-h-96 overflow-y-auto">
              <div>
                <Label htmlFor="edit-name">Company Name</Label>
                <Input
                  id="edit-name"
                  value={editingCompany.name}
                  onChange={(e) => setEditingCompany({...editingCompany, name: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={editingCompany.description || ""}
                  onChange={(e) => setEditingCompany({...editingCompany, description: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="edit-address">Address</Label>
                <Input
                  id="edit-address"
                  value={editingCompany.address || ""}
                  onChange={(e) => setEditingCompany({...editingCompany, address: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="edit-city">City</Label>
                  <Input
                    id="edit-city"
                    value={editingCompany.city || ""}
                    onChange={(e) => setEditingCompany({...editingCompany, city: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-state">State</Label>
                  <Input
                    id="edit-state"
                    value={editingCompany.state || ""}
                    onChange={(e) => setEditingCompany({...editingCompany, state: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-postcode">Postcode</Label>
                  <Input
                    id="edit-postcode"
                    value={editingCompany.postcode || ""}
                    onChange={(e) => setEditingCompany({...editingCompany, postcode: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-phone">Phone</Label>
                  <Input
                    id="edit-phone"
                    value={editingCompany.phone || ""}
                    onChange={(e) => setEditingCompany({...editingCompany, phone: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-email">Email</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={editingCompany.email || ""}
                    onChange={(e) => setEditingCompany({...editingCompany, email: e.target.value})}
                  />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditCompany}>
              Update Company
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
