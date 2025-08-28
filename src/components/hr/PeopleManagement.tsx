
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PeopleDashboard } from "./people/PeopleDashboard";
import { EmployeeOnboarding } from "./people/EmployeeOnboarding";
import { PeopleTable } from "./people/PeopleTable";
import { EmployeeGroups } from "./people/EmployeeGroups";
import { useLanguage } from "@/contexts/LanguageContext";
import { useEmployeeData } from "@/hooks/useEmployeeData";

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
  initialSubTab = "overview",
  onSubTabChange 
}: PeopleManagementProps) => {
  const [activeSubTab, setActiveSubTab] = useState(initialSubTab);
  const [refreshKey, setRefreshKey] = useState(0);
  const { t } = useLanguage();
  const { employees, refreshEmployees } = useEmployeeData();

  useEffect(() => {
    setActiveSubTab(initialSubTab);
  }, [initialSubTab]);

  const handleSubTabChange = (tab: string) => {
    setActiveSubTab(tab);
    onSubTabChange?.(tab);
  };

  const handleEmployeeAdded = () => {
    // Refresh the employee data
    refreshEmployees();
    // Refresh the local data by incrementing the key
    setRefreshKey(prev => prev + 1);
    // Switch back to employee directory to show the new employee
    handleSubTabChange("directory");
  };

  const getPageTitle = () => {
    switch (activeSubTab) {
      case "overview":
        return "People Overview & Analytics";
      case "directory":
        return "Employee Directory";
      case "onboarding":
        return "Add New Employee";
      case "groups":
        return "Employee Groups";
      default:
        return "People Management";
    }
  };

  const getPageDescription = () => {
    switch (activeSubTab) {
      case "overview":
        return "Overview of people metrics, analytics, and insights";
      case "directory":
        return "Complete list of all employees with search and filter capabilities";
      case "onboarding":
        return "Complete the onboarding process for new team members";
      case "groups":
        return "Manage employee groups with custom policies and settings";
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
          {activeSubTab === "overview" && (
            <PeopleDashboard 
              key={refreshKey} 
              user={user} 
              onAddEmployee={() => handleSubTabChange("onboarding")} 
            />
          )}

          {activeSubTab === "directory" && (
            <PeopleTable 
              key={refreshKey}
              employees={employees} 
              onEmployeeUpdated={refreshEmployees}
              onAddEmployee={() => handleSubTabChange("onboarding")}
            />
          )}

          {activeSubTab === "onboarding" && (
            <EmployeeOnboarding 
              user={user} 
              onEmployeeAdded={handleEmployeeAdded}
            />
          )}

          {activeSubTab === "groups" && (
            <EmployeeGroups 
              user={user}
              employees={employees}
              onGroupsUpdated={() => {
                // Refresh data if needed
                setRefreshKey(prev => prev + 1);
              }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
};
