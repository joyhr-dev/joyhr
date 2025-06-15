
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Trash2 } from "lucide-react";
import { PendingInvitation } from "./types";

interface InvitationListProps {
  invitations: PendingInvitation[];
  onRevokeInvitation: (invitationId: string, email: string) => void;
}

export const InvitationList = ({ invitations, onRevokeInvitation }: InvitationListProps) => {
  if (invitations.length === 0) return null;

  return (
    <div className="space-y-4 pt-6">
      <div>
        <h3 className="text-lg font-semibold">Pending Invitations</h3>
        <p className="text-gray-600">These employees have been invited but have not completed their registration.</p>
      </div>
      <div className="grid gap-4">
        {invitations.map((invite) => (
          <Card key={invite.id}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Mail className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h4 className="font-medium">
                      {invite.full_name}
                    </h4>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Mail className="w-3 h-3" />
                      <span>{invite.email}</span>
                      <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                        Invited
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRevokeInvitation(invite.id, invite.email)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="sr-only">Revoke Invitation</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
