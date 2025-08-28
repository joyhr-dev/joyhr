import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, Trash2, Users, Settings } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

interface Group {
  id: string;
  name: string;
  description: string;
  category: string;
  memberCount: number;
  policyTypes: string[];
  createdDate: string;
  lastModified: string;
}

interface GroupsTableProps {
  groups: Group[];
  onEditGroup: (group: Group) => void;
  onDeleteGroup: (groupId: string) => void;
}

export const GroupsTable = ({ groups, onEditGroup, onDeleteGroup }: GroupsTableProps) => {
  const [deletingGroupId, setDeletingGroupId] = useState<string | null>(null);

  const handleDelete = async (groupId: string) => {
    setDeletingGroupId(groupId);
    await onDeleteGroup(groupId);
    setDeletingGroupId(null);
  };

  const getPolicyTypeIcon = (policyType: string) => {
    switch (policyType.toLowerCase()) {
      case 'leave':
        return '🏖️';
      case 'attendance':
        return '⏰';
      case 'working_hours':
        return '🕐';
      case 'payroll':
        return '💰';
      default:
        return '⚙️';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'department':
        return 'bg-blue-100 text-blue-800';
      case 'role-based':
        return 'bg-green-100 text-green-800';
      case 'custom':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (groups.length === 0) {
    return (
      <div className="text-center py-8">
        <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No groups created yet</h3>
        <p className="text-gray-500 mb-4">
          Create your first employee group to start organizing employees with custom policies.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50">
            <TableHead>Group Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Members</TableHead>
            <TableHead>Policies</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Last Modified</TableHead>
            <TableHead className="text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {groups.map((group) => (
            <TableRow key={group.id} className="hover:bg-gray-50">
              <TableCell>
                <div>
                  <div className="font-medium text-gray-900">{group.name}</div>
                  {group.description && (
                    <div className="text-sm text-gray-500">{group.description}</div>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <Badge className={getCategoryColor(group.category)}>
                  {group.category}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">{group.memberCount}</span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  {group.policyTypes.map((policyType, index) => (
                    <span key={index} className="text-lg" title={policyType}>
                      {getPolicyTypeIcon(policyType)}
                    </span>
                  ))}
                  {group.policyTypes.length === 0 && (
                    <span className="text-sm text-gray-500">Global policies</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="text-sm text-gray-900">
                  {new Date(group.createdDate).toLocaleDateString()}
                </div>
              </TableCell>
              <TableCell>
                <div className="text-sm text-gray-900">
                  {new Date(group.lastModified).toLocaleDateString()}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-center">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEditGroup(group)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Group
                      </DropdownMenuItem>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <DropdownMenuItem
                            onSelect={(e) => e.preventDefault()}
                            className="text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Group
                          </DropdownMenuItem>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Group</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{group.name}"? This action cannot be undone.
                              All group members will lose their group-specific policies and revert to company global policies.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(group.id)}
                              className="bg-red-600 hover:bg-red-700"
                              disabled={deletingGroupId === group.id}
                            >
                              {deletingGroupId === group.id ? 'Deleting...' : 'Delete Group'}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
