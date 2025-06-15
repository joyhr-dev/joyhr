
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Send } from "lucide-react";

interface DirectInvitationFormProps {
  email: string;
  name: string;
  onEmailChange: (email: string) => void;
  onNameChange: (name: string) => void;
  onSendInvitation: () => void;
  loading: boolean;
  disabled?: boolean;
}

export const DirectInvitationForm = ({
  email,
  name,
  onEmailChange,
  onNameChange,
  onSendInvitation,
  loading,
  disabled
}: DirectInvitationFormProps) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Send className="w-5 h-5" />
        Send Direct Invitation
      </CardTitle>
      <CardDescription>
        The employee will receive a signup link and complete all their information during registration.
      </CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="direct-name">Employee Name</Label>
        <Input
          id="direct-name"
          placeholder="Enter employee's full name"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="direct-email">Email Address</Label>
        <Input
          id="direct-email"
          type="email"
          placeholder="Enter employee's email address"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
        />
      </div>
      <Button
        onClick={onSendInvitation}
        disabled={loading || !email || !name || disabled}
        className="w-full"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Sending Invitation...
          </>
        ) : (
          <>
            <Send className="w-4 h-4 mr-2" />
            Send Invitation Link
          </>
        )}
      </Button>
    </CardContent>
  </Card>
);
