
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, AlertCircle } from "lucide-react";
import { CreateLeaveRequestDialog } from "./CreateLeaveRequestDialog";
import { LeavePoliciesDialog } from "./LeavePoliciesDialog";

export const LeaveQuickActions = () => {
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);
  const [isPoliciesOpen, setIsPoliciesOpen] = useState(false);

  const handleRequestSuccess = () => {
    // Leave request created successfully
    // The dialog will handle the toast notification
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button 
              className="h-auto p-4 flex flex-col items-center space-y-2"
              onClick={() => setIsRequestDialogOpen(true)}
            >
              <FileText className="w-6 h-6" />
              <span>Request Leave</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-auto p-4 flex flex-col items-center space-y-2"
              onClick={() => setIsPoliciesOpen(true)}
            >
              <AlertCircle className="w-6 h-6" />
              <span>Leave Policies</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <CreateLeaveRequestDialog
        isOpen={isRequestDialogOpen}
        onClose={() => setIsRequestDialogOpen(false)}
        onSuccess={handleRequestSuccess}
      />

      <LeavePoliciesDialog
        isOpen={isPoliciesOpen}
        onClose={() => setIsPoliciesOpen(false)}
      />
    </>
  );
};
