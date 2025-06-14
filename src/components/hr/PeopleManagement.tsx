
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PeopleDashboard } from "./people/PeopleDashboard";
import { EmployeeOnboarding } from "./people/EmployeeOnboarding";
import { useLanguage } from "@/contexts/LanguageContext";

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
  const { t } = useLanguage();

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

  const getPageTitle = () => {
    switch (activeSubTab) {
      case "onboarding":
        return "Add New Employee";
      case "dashboard":
      default:
        return "Employee Directory";
    }
  };

  const getPageDescription = () => {
    switch (activeSubTab) {
      case "onboarding":
        return "Complete the onboarding process for new team members";
      case "dashboard":
      default:
        return t('nav.people');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{getPageTitle()}</h2>
        <p className="text-gray-600">{getPageDescription()}</p>
      </div>

      <Card>
        <CardContent className="p-6">
          {activeSubTab === "dashboard" && (
            <PeopleDashboard 
              key={refreshKey} 
              user={user} 
              onAddEmployee={() => handleSubTabChange("onboarding")} 
            />
          )}

          {activeSubTab === "onboarding" && (
            <EmployeeOnboarding 
              user={user} 
              onEmployeeAdded={handleEmployeeAdded}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
};
