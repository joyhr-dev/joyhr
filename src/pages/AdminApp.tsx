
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
    lastLogin: "Recently",
    companyId: profile?.company_id || null
  } : {
    id: "mock-admin",
    name: "Admin User",
    email: "admin@company.com",
    role: "company_admin",
    avatar: "",
    department: "Administration",
    position: "Administrator",
    status: "active",
    lastLogin: "Recently",
    companyId: "mock-company-id"
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950">
      <Header user={user} />

      <div className="flex">
        <AdminSidebar user={user} activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Main Content */}
        <main className="flex-1 p-8 ml-0 transition-all duration-300 ease-in-out">
          <div className="max-w-7xl mx-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsContent value="dashboard" className="mt-0">
                <div className="animate-fade-in">
                  <AdminDashboard user={user} />
                </div>
              </TabsContent>

              <TabsContent value="company-management" className="mt-0">
                <div className="animate-fade-in">
                  <CompanyManagementSettings />
                </div>
              </TabsContent>

              <TabsContent value="individual-management" className="mt-0">
                <div className="animate-fade-in">
                  <UserManagement user={user} />
                </div>
              </TabsContent>

              <TabsContent value="admin-management" className="mt-0">
                <div className="animate-fade-in">
                  <AdminManagement user={user} />
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminApp;
