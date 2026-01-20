import { useState, useEffect } from "react";
import { EmployeeGroups } from "./people/EmployeeGroups";
import { useEmployeeData } from "@/hooks/useEmployeeData";
import { AppUser } from "@/types/user";
import { Company } from "@/types/company";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface GroupManagementProps {
  user: AppUser;
  currentCompany: Company | null;
}

export const GroupManagement = ({ user, currentCompany }: GroupManagementProps) => {
  const { employees, refreshEmployees } = useEmployeeData();
  const [groupsUpdated, setGroupsUpdated] = useState(0);

  const handleGroupsUpdated = () => {
    setGroupsUpdated(prev => prev + 1);
    refreshEmployees();
  };

  if (!currentCompany) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Group Management</CardTitle>
            <CardDescription>Organize employees into groups with custom policies</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-gray-600">Please select a company to manage groups.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Group Management</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Organize employees into groups with custom policies and settings
        </p>
      </div>

      <EmployeeGroups
        user={user}
        currentCompany={currentCompany}
        employees={employees}
        onGroupsUpdated={handleGroupsUpdated}
        key={groupsUpdated}
      />
    </div>
  );
};



