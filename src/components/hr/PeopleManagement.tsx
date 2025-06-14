
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PeopleDashboard } from "./people/PeopleDashboard";
import { EmployeeOnboarding } from "./people/EmployeeOnboarding";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface PeopleManagementProps {
  user: User;
  initialSubTab?: string;
  onSubTabChange?: (tab: string) => void;
}

export const PeopleManagement = ({ 
  user, 
  initialSubTab = "dashboard",
  onSubTabChange 
}: PeopleManagementProps) => {
  const [activeSubTab, setActiveSubTab] = useState(initialSubTab);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setActiveSubTab(initialSubTab);
  }, [initialSubTab]);

  const handleSubTabChange = (tab: string) => {
    setActiveSubTab(tab);
    onSubTabChange?.(tab);
  };

  const handleEmployeeAdded = () => {
    // Refresh the dashboard data by incrementing the key
    setRefreshKey(prev => prev + 1);
    // Switch back to dashboard to show the new employee
    handleSubTabChange("dashboard");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">People Management</h2>
        <p className="text-gray-600">Manage your workforce with comprehensive employee tools</p>
      </div>

      <Card>
        <CardHeader>
          <Tabs value={activeSubTab} onValueChange={handleSubTabChange}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="onboarding">Add Employee</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>

        <CardContent>
          <Tabs value={activeSubTab} onValueChange={handleSubTabChange}>
            <TabsContent value="dashboard" className="mt-0">
              <PeopleDashboard 
                key={refreshKey} 
                user={user} 
                onAddEmployee={() => handleSubTabChange("onboarding")} 
              />
            </TabsContent>

            <TabsContent value="onboarding" className="mt-0">
              <EmployeeOnboarding 
                user={user} 
                onEmployeeAdded={handleEmployeeAdded}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};
