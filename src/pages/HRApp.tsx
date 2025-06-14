
import { useState } from "react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { LeaveManagement } from "@/components/hr/LeaveManagement";
import { UserManagement } from "@/components/hr/UserManagement";
import { PeopleManagement } from "@/components/hr/PeopleManagement";
import { PayrollManagement } from "@/components/hr/PayrollManagement";
import { AttendanceManagement } from "@/components/hr/AttendanceManagement";
import { Header } from "@/components/hr/layout/Header";
import { Sidebar } from "@/components/hr/layout/Sidebar";
import { Dashboard } from "@/components/hr/layout/Dashboard";
import { Settings } from "@/components/hr/layout/Settings";

// Mock user data
const mockUser = {
  id: "1",
  name: "John Doe",
  email: "john.doe@company.com",
  role: "company_admin", // 'employee', 'hr_admin', 'company_admin'
  avatar: "",
  department: "Engineering",
  position: "Senior Developer"
};

const HRApp = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [user] = useState(mockUser);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header user={user} />

      <div className="flex">
        <Sidebar user={user} activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Main Content */}
        <main className="flex-1 p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsContent value="dashboard" className="mt-0">
              <Dashboard user={user} />
            </TabsContent>

            <TabsContent value="people" className="mt-0">
              <PeopleManagement user={user} />
            </TabsContent>

            <TabsContent value="payroll" className="mt-0">
              <PayrollManagement user={user} />
            </TabsContent>

            <TabsContent value="attendance" className="mt-0">
              <AttendanceManagement user={user} />
            </TabsContent>

            <TabsContent value="leave" className="mt-0">
              <LeaveManagement user={user} />
            </TabsContent>

            {(user.role === 'company_admin' || user.role === 'hr_admin') && (
              <TabsContent value="users" className="mt-0">
                <UserManagement user={user} />
              </TabsContent>
            )}

            <TabsContent value="settings" className="mt-0">
              <Settings user={user} />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
};

export default HRApp;
