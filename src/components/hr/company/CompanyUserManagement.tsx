
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Plus, Users } from "lucide-react";
import { useCompanyUsers } from "@/hooks/useCompanyUsers";
import { InviteUserDialogContent } from "./InviteUserDialogContent";
import { UserList } from "./UserList";
import { InvitationList } from "./InvitationList";

interface CompanyUserManagementProps {
  companyId: string;
  companyName: string;
}

export const CompanyUserManagement = ({ companyId, companyName }: CompanyUserManagementProps) => {
  const { 
    companyUsers, 
    pendingInvitations, 
    isLoading, 
    addUser, 
    removeUser, 
    revokeInvitation 
  } = useCompanyUsers(companyId, companyName);
  
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const handleAddUser = async (email: string, role: string) => {
    const success = await addUser(email, role);
    if (success) {
      setIsInviteDialogOpen(false);
    }
    return success;
  };

  const isEmpty = companyUsers.length === 0 && pendingInvitations.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Company Users</h3>
          <p className="text-gray-600">Manage users for {companyName}</p>
        </div>
        <Button onClick={() => setIsInviteDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add User
        </Button>
      </div>

      <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
        <InviteUserDialogContent 
            companyName={companyName}
            onInviteUser={handleAddUser}
            onCancel={() => setIsInviteDialogOpen(false)}
        />
      </Dialog>
      
      <UserList users={companyUsers} onRemoveUser={removeUser} />
      
      <InvitationList invitations={pendingInvitations} onRevokeInvitation={revokeInvitation} />

      {isEmpty && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Users</h3>
              <p className="text-gray-600 mb-4">
                This company doesn't have any users or pending invitations yet.
              </p>
              <Button onClick={() => setIsInviteDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add First User
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
