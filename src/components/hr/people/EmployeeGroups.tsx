import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Users, Settings, Clock, TrendingUp } from "lucide-react";
import { useEmployeeGroups } from "@/hooks/useEmployeeGroups";
import { GroupModal } from "./GroupModal";
import { GroupsTable } from "./GroupsTable";
import type { AppUser } from "@/types/user";
import type { Employee } from "@/types/employee";
import type { Company } from "@/types/company";

interface EmployeeGroupsProps {
  user: AppUser;
  currentCompany: Company;
  employees: Employee[];
  onGroupsUpdated: () => void;
}

export const EmployeeGroups = ({ user, currentCompany, employees, onGroupsUpdated }: EmployeeGroupsProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<any>(null);
  
  // Safety check for currentCompany
  if (!currentCompany) {
    return (
      <div className="text-center py-8">
        <div className="text-red-600 mb-4">Company context not available</div>
        <p className="text-gray-600">Please ensure you have selected a company.</p>
      </div>
    );
  }
  
  const { groups, stats, isLoading, error, refreshGroups, createGroup, updateGroup, deleteGroup } = useEmployeeGroups(currentCompany.id);

  const handleCreateGroup = () => {
    setEditingGroup(null);
    setIsModalOpen(true);
  };

  const handleEditGroup = (group: any) => {
    setEditingGroup(group);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingGroup(null);
  };

  const handleGroupSaved = async (groupData: any) => {
    try {
      if (editingGroup) {
        await updateGroup(editingGroup.id, groupData);
      } else {
        await createGroup(groupData);
      }
      refreshGroups();
      onGroupsUpdated();
      handleModalClose();
    } catch (error) {
      // Error handling is done in the hook
      console.error('Failed to save group:', error);
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    try {
      await deleteGroup(groupId);
      refreshGroups();
      onGroupsUpdated();
    } catch (error) {
      // Error handling is done in the hook
      console.error('Failed to delete group:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading groups...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <div className="text-red-600 mb-4">Failed to load groups: {error}</div>
        <Button onClick={refreshGroups} variant="outline">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Groups</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalGroups}</div>
            <p className="text-xs text-muted-foreground">
              Active employee groups
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalMembers}</div>
            <p className="text-xs text-muted-foreground">
              Employees in groups
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Custom Policies</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.groupsWithCustomPolicies}</div>
            <p className="text-xs text-muted-foreground">
              Groups with custom settings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recently Updated</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.recentlyUpdated}</div>
            <p className="text-xs text-muted-foreground">
              Groups updated this month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Groups Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Employee Groups</CardTitle>
              <p className="text-sm text-muted-foreground">
                Manage employee groups with custom policies and settings
              </p>
            </div>
            <Button onClick={handleCreateGroup} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create New Group
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <GroupsTable
            groups={groups}
            onEditGroup={handleEditGroup}
            onDeleteGroup={handleDeleteGroup}
          />
        </CardContent>
      </Card>

      {/* Group Modal */}
      {isModalOpen && (
        <GroupModal
          group={editingGroup}
          employees={employees}
          onSave={handleGroupSaved}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
};
