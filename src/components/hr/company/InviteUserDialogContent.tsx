
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface InviteUserDialogContentProps {
  companyName: string;
  onInviteUser: (email: string, role: string) => Promise<boolean>;
  onCancel: () => void;
}

export const InviteUserDialogContent = ({ companyName, onInviteUser, onCancel }: InviteUserDialogContentProps) => {
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState("employee");

  const handleInvite = async () => {
    const success = await onInviteUser(newUserEmail, newUserRole);
    if (success) {
      setNewUserEmail("");
      setNewUserRole("employee");
    }
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Add User to {companyName}</DialogTitle>
        <DialogDescription>
          Enter the email address of the user you want to add to this company. The user must have an existing account on the platform.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-4">
        <div>
          <Label htmlFor="user-email">Email Address</Label>
          <Input
            id="user-email"
            type="email"
            value={newUserEmail}
            onChange={(e) => setNewUserEmail(e.target.value)}
            placeholder="user@example.com"
          />
        </div>
        <div>
          <Label htmlFor="user-role">Role</Label>
          <Select value={newUserRole} onValueChange={setNewUserRole}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="employee">Employee</SelectItem>
              <SelectItem value="hr_admin">HR Admin</SelectItem>
              <SelectItem value="company_admin">Company Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={handleInvite}>
          Add User
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};
