
import { useState, useEffect } from "react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { UserManagement } from "@/components/hr/UserManagement";
import { Header } from "@/components/hr/layout/Header";
import { AdminSidebar } from "@/components/hr/layout/AdminSidebar";
import { AdminDashboard } from "@/components/hr/layout/AdminDashboard";
import { CompanyManagementSettings } from "@/components/hr/settings/sections/CompanyManagementSettings";
import { AdminManagement } from "@/components/hr/admin/AdminManagement";
import { useAuth } from "@/hooks/useUnifiedAuth";
import { supabase } from "@/integrations/supabase/client";
import { Company } from "@/types/company";

const AdminApp = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const { profile, userRole } = useAuth();
  const [userCompanies, setUserCompanies] = useState<Company[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

  useEffect(() => {
    const fetchUserCompanies = async () => {
      if (profile?.id) {
        const { data, error } = await supabase
          .from('company_users')
          .select('companies!inner(*)')
          .eq('user_id', profile.id)
          .eq('companies.is_active', true);

        if (error) {
          console.error("Error fetching user companies:", error);
          return;
        }
        
        if (data) {
          const companies = data.map(item => item.companies).filter(Boolean) as Company[];
          setUserCompanies(companies);
          if (companies.length > 0) {
            setSelectedCompany(companies[0]);
          }
        }
      }
    };
    if (profile?.id) {
        fetchUserCompanies();
    }
  }, [profile?.id]);

  // Create user object compatible with existing components
  // If no authenticated user, create a mock admin user for testing
  const user = profile ? {
    id: profile?.id || "",
    name: `${profile?.first_name || ""} ${profile?.last_name || ""}`.trim() || "User",
    email: profile?.email || "",
    role: userRole?.role || "employee",
    avatar: profile?.avatar_url || "",
    department: userRole?.role === 'system_admin' ? "System Administration" : (profile?.department || "General"),
    position: userRole?.role === 'system_admin' ? "System Administrator" : (profile?.position || "Employee"),
    status: profile?.status || "active",
    lastLogin: "Recently",
    companyId: selectedCompany?.id || null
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
                  <AdminDashboard user={user} companies={userCompanies} selectedCompany={selectedCompany} onSelectCompany={setSelectedCompany} />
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
