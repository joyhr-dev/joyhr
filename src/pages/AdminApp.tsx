
import { useState } from "react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { UserManagement } from "@/components/hr/UserManagement";
import { Header } from "@/components/hr/layout/Header";
import { AdminSidebar } from "@/components/hr/layout/AdminSidebar";
import { AdminDashboard } from "@/components/hr/layout/AdminDashboard";
import { CompanyManagementSettings } from "@/components/hr/settings/sections/CompanyManagementSettings";
import { AdminManagement } from "@/components/hr/admin/AdminManagement";
import { useAuth } from "@/contexts/AuthContext";

const AdminApp = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const { profile, userRole } = useAuth();

  // Create user object compatible with existing components
  // If no authenticated user, create a mock admin user for testing
  const user = profile ? {
    id: profile?.id || "",
    name: `${profile?.first_name || ""} ${profile?.last_name || ""}`.trim() || "User",
    email: profile?.email || "",
    role: userRole?.role || "employee",
    avatar: profile?.avatar_url || "",
    department: profile?.department || "General",
    position: profile?.position || "Employee",
    status: profile?.status || "active",
    lastLogin: "Recently"
  } : {
    id: "mock-admin",
    name: "Admin User",
    email: "admin@company.com",
    role: "company_admin",
    avatar: "",
    department: "Administration",
    position: "Administrator",
    status: "active",
    lastLogin: "Recently"
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header user={user} />

      <div className="flex">
        <AdminSidebar user={user} activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Main Content */}
        <main className="flex-1 p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsContent value="dashboard" className="mt-0">
              <AdminDashboard user={user} />
            </TabsContent>

            <TabsContent value="company-management" className="mt-0">
              <CompanyManagementSettings />
            </TabsContent>

            <TabsContent value="individual-management" className="mt-0">
              <UserManagement user={user} />
            </TabsContent>

            <TabsContent value="admin-management" className="mt-0">
              <AdminManagement user={user} />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
};

export default AdminApp;
