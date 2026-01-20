import { useState } from "react";
import { Header } from "@/components/hr/layout/Header";
import { AppUser } from "@/types/user";
import { Company } from "@/types/company";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { createCompany } from "@/services/companyService";

interface SystemAdminDashboardProps {
  user: AppUser;
  onCompanyCreated: (company: Company) => void;
}

export const SystemAdminDashboard = ({ user, onCompanyCreated }: SystemAdminDashboardProps) => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [companyData, setCompanyData] = useState({
    name: '',
    code: '',
    description: ''
  });
  const { toast } = useToast();

  const handleCreateCompany = async () => {
    if (!companyData.name || !companyData.code) {
      toast({
        title: "Validation Error",
        description: "Company name and code are required.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsCreating(true);
      const newCompany = await createCompany(companyData, user.id);
      
      toast({
        title: "Company Created",
        description: `${companyData.name} has been successfully created.`,
      });

      setIsCreateDialogOpen(false);
      setCompanyData({ name: '', code: '', description: '' });
      onCompanyCreated(newCompany);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create company.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header user={user} />
      
      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            System Administration
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage companies and system-wide settings
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Company Management</CardTitle>
              <CardDescription>
                Create and manage companies in the system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full">
                    Create New Company
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Create New Company</DialogTitle>
                    <DialogDescription>
                      Add a new company to the system. This will create the company and link you as the administrator.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">
                        Name
                      </Label>
                      <Input
                        id="name"
                        value={companyData.name}
                        onChange={(e) => setCompanyData(prev => ({ ...prev, name: e.target.value }))}
                        className="col-span-3"
                        placeholder="Company Name"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="code" className="text-right">
                        Code
                      </Label>
                      <Input
                        id="code"
                        value={companyData.code}
                        onChange={(e) => setCompanyData(prev => ({ ...prev, code: e.target.value }))}
                        className="col-span-3"
                        placeholder="COMP"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="description" className="text-right">
                        Description
                      </Label>
                      <Textarea
                        id="description"
                        value={companyData.description}
                        onChange={(e) => setCompanyData(prev => ({ ...prev, description: e.target.value }))}
                        className="col-span-3"
                        placeholder="Company description (optional)"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3">
                    <Button
                      variant="outline"
                      onClick={() => setIsCreateDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleCreateCompany}
                      disabled={isCreating}
                    >
                      {isCreating ? "Creating..." : "Create Company"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>
                Manage system users and their roles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" disabled>
                Manage Users
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>System Settings</CardTitle>
              <CardDescription>
                Configure system-wide settings and defaults
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" disabled>
                System Settings
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};












