
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users } from "lucide-react";
import { useCompanyData } from "@/hooks/useCompanyData";
import { useEmployeeRegistrationApplications, RegistrationApplication } from "@/hooks/useEmployeeRegistrationApplications";
import { EmployeeRegistrationApplicationsTable } from "./EmployeeRegistrationApplicationsTable";
import { RegistrationApplicationDetailsModal } from "./RegistrationApplicationDetailsModal";

interface EmployeeRegistrationApplicationsProps {
  onApplicationProcessed?: () => void;
}

export const EmployeeRegistrationApplications = ({ onApplicationProcessed }: EmployeeRegistrationApplicationsProps) => {
  const { applications, isLoading, actionLoading, handleApprove, handleReject } = useEmployeeRegistrationApplications(onApplicationProcessed);
  const [selectedApplication, setSelectedApplication] = useState<RegistrationApplication | null>(null);
  const { currentCompany } = useCompanyData();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading registration applications...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-blue-500" />
                <span>Employee Registration Applications</span>
              </CardTitle>
              <CardDescription>
                Review and approve employee registration requests submitted through the registration portal
              </CardDescription>
            </div>
            {applications.length > 0 && (
              <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                {applications.length} pending
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p>No pending registration applications at the moment.</p>
              <p className="text-sm text-gray-400 mt-2">
                Employees can register at: <span className="font-mono">/register?company={currentCompany?.code}</span>
              </p>
            </div>
          ) : (
            <EmployeeRegistrationApplicationsTable
              applications={applications}
              onApprove={handleApprove}
              onReject={handleReject}
              onViewDetails={setSelectedApplication}
              actionLoading={actionLoading}
            />
          )}
        </CardContent>
      </Card>

      <RegistrationApplicationDetailsModal
        application={selectedApplication}
        open={!!selectedApplication}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedApplication(null);
          }
        }}
        onApprove={(app) => {
          handleApprove(app);
          setSelectedApplication(null);
        }}
        onReject={(app) => {
          handleReject(app);
          setSelectedApplication(null);
        }}
        actionLoading={actionLoading}
      />
    </>
  );
};
