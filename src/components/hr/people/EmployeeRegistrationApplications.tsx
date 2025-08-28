
import { useEmployeeRegistrationApplications } from "@/hooks/useEmployeeRegistrationApplications";
import { EmployeeRegistrationApplicationsTable } from "./EmployeeRegistrationApplicationsTable";

interface EmployeeRegistrationApplicationsProps {
  onApplicationApproved?: () => void;
}

export const EmployeeRegistrationApplications = ({ onApplicationApproved }: EmployeeRegistrationApplicationsProps) => {
  const { 
    applications, 
    isLoading, 
    actionLoading, 
    handleApprove, 
    handleReject, 
    updateApplication 
  } = useEmployeeRegistrationApplications(onApplicationApproved);

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
        <div className="text-center">Loading employee registration applications...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
          <span>Employee Registration Applications</span>
        </div>
        <div className="text-sm text-gray-500">
          {applications.length} pending application{applications.length !== 1 ? 's' : ''}
        </div>
      </div>

      {applications.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No pending employee registration applications at the moment.
        </div>
      ) : (
        <EmployeeRegistrationApplicationsTable
          applications={applications}
          onApprove={handleApprove}
          onReject={handleReject}
          onUpdate={updateApplication}
          actionLoading={actionLoading}
        />
      )}
    </div>
  );
};
