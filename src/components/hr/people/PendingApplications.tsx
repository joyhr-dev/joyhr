
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle } from "lucide-react";
import { usePendingApplications } from "@/hooks/usePendingApplications";
import { PendingApplicationsTable } from "./PendingApplicationsTable";

interface PendingApplicationsProps {
  onApplicationApproved?: () => void;
}

export const PendingApplications = ({ onApplicationApproved }: PendingApplicationsProps) => {
  const { applications, isLoading, actionLoading, handleApprove, handleReject } = usePendingApplications(onApplicationApproved);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading pending applications...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-orange-500" />
              <span>Pending Applications</span>
            </CardTitle>
            <CardDescription>
              Review and approve employee onboarding applications
            </CardDescription>
          </div>
          {applications.length > 0 && (
            <Badge variant="secondary" className="bg-orange-100 text-orange-700">
              {applications.length} pending
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {applications.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No pending applications at the moment.
          </div>
        ) : (
          <PendingApplicationsTable
            applications={applications}
            onApprove={handleApprove}
            onReject={handleReject}
            actionLoading={actionLoading}
          />
        )}
      </CardContent>
    </Card>
  );
};
