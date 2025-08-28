
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle, XCircle, Clock, Eye, Edit } from "lucide-react";
import type { EmployeeRegistrationApplication } from "@/hooks/useEmployeeRegistrationApplications";
import { EmployeeRegistrationEditView } from "./EmployeeRegistrationEditView";

interface EmployeeRegistrationApplicationsTableProps {
  applications: EmployeeRegistrationApplication[];
  onApprove: (application: EmployeeRegistrationApplication) => void;
  onReject: (application: EmployeeRegistrationApplication) => void;
  onUpdate: (applicationId: string, updates: Partial<EmployeeRegistrationApplication>) => Promise<boolean>;
  actionLoading: string | null;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    case 'approved':
      return 'bg-green-100 text-green-700 border-green-200';
    case 'rejected':
      return 'bg-red-100 text-red-700 border-red-200';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'pending':
      return <Clock className="w-3 h-3" />;
    case 'approved':
      return <CheckCircle className="w-3 h-3" />;
    case 'rejected':
      return <XCircle className="w-3 h-3" />;
    default:
      return null;
  }
};

export const EmployeeRegistrationApplicationsTable = ({ 
  applications, 
  onApprove, 
  onReject, 
  onUpdate,
  actionLoading 
}: EmployeeRegistrationApplicationsTableProps) => {
  const [selectedApplication, setSelectedApplication] = useState<EmployeeRegistrationApplication | null>(null);

  const handleView = (application: EmployeeRegistrationApplication) => {
    setSelectedApplication(application);
  };

  const handleClose = () => {
    setSelectedApplication(null);
  };

  const handleSave = async (updates: Partial<EmployeeRegistrationApplication>) => {
    if (!selectedApplication) return false;
    
    const success = await onUpdate(selectedApplication.id, updates);
    if (success) {
      // Update the local state to reflect changes
      setSelectedApplication(prev => prev ? { ...prev, ...updates } : null);
    }
    return success;
  };

  return (
    <>
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Job Title</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.map((application) => (
              <TableRow key={application.id} className="hover:bg-gray-50">
                <TableCell className="font-medium">{application.full_name}</TableCell>
                <TableCell>{application.email}</TableCell>
                <TableCell>{application.phone}</TableCell>
                <TableCell>{application.job_title || 'Not specified'}</TableCell>
                <TableCell>
                  {application.department ? (
                    <Badge variant="outline">{application.department}</Badge>
                  ) : (
                    <span className="text-gray-500">Not specified</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge className={`${getStatusColor(application.status)} border flex items-center space-x-1 w-fit`}>
                    {getStatusIcon(application.status)}
                    <span className="capitalize">{application.status}</span>
                  </Badge>
                </TableCell>
                <TableCell>
                  {new Date(application.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleView(application)}
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                    >
                      <Eye className="w-4 h-4" />
                      View
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onApprove(application)}
                      disabled={actionLoading === application.id}
                      className="text-green-600 hover:text-green-700 hover:bg-green-50"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onReject(application)}
                      disabled={actionLoading === application.id}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <XCircle className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Edit/View Modal */}
      {selectedApplication && (
        <EmployeeRegistrationEditView
          application={selectedApplication}
          onSave={handleSave}
          onApprove={onApprove}
          onReject={onReject}
          actionLoading={actionLoading}
          onClose={handleClose}
        />
      )}
    </>
  );
};
