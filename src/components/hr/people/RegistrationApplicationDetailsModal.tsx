
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckCircle, XCircle } from "lucide-react";
import type { RegistrationApplication } from "@/hooks/useEmployeeRegistrationApplications";

interface RegistrationApplicationDetailsModalProps {
  application: RegistrationApplication | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove: (application: RegistrationApplication) => void;
  onReject: (application: RegistrationApplication) => void;
  actionLoading: string | null;
}

export const RegistrationApplicationDetailsModal = ({
  application,
  open,
  onOpenChange,
  onApprove,
  onReject,
  actionLoading,
}: RegistrationApplicationDetailsModalProps) => {
  if (!application) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Registration Application Details</DialogTitle>
          <DialogDescription>
            Review the complete application from {application.full_name}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-sm text-gray-600">Full Name</h4>
              <p>{application.full_name}</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-gray-600">Email</h4>
              <p>{application.email}</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-gray-600">Phone</h4>
              <p>{application.phone}</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-gray-600">Position</h4>
              <p>{application.job_title}</p>
            </div>
          </div>
          {application.application_data && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-2">Additional Details</h4>
              <div className="text-sm space-y-1">
                {application.application_data.icNumber && (
                  <p><span className="font-medium">IC Number:</span> {application.application_data.icNumber}</p>
                )}
                 {application.application_data.passportNumber && (
                  <p><span className="font-medium">Passport Number:</span> {application.application_data.passportNumber}</p>
                )}
                {application.application_data.dateOfBirth && (
                  <p><span className="font-medium">Date of Birth:</span> {new Date(application.application_data.dateOfBirth).toLocaleDateString()}</p>
                )}
                {application.application_data.gender && (
                  <p><span className="font-medium">Gender:</span> {application.application_data.gender}</p>
                )}
                {application.application_data.address && (
                  <p><span className="font-medium">Address:</span> {application.application_data.address}, {application.application_data.postcode} {application.application_data.city}, {application.application_data.state}</p>
                )}
                {application.application_data.emergencyContactName && (
                  <p><span className="font-medium">Emergency Contact:</span> {application.application_data.emergencyContactName} ({application.application_data.emergencyContactRelation}) - {application.application_data.emergencyContactPhone}</p>
                )}
              </div>
            </div>
          )}
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              variant="outline"
              onClick={() => onReject(application)}
              disabled={actionLoading === application.id}
              className="text-red-600 hover:text-red-700"
            >
              <XCircle className="w-4 h-4 mr-2" />
              Reject
            </Button>
            <Button
              onClick={() => onApprove(application)}
              disabled={actionLoading === application.id}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Approve & Create Employee
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
