import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useApprovalRequests } from "@/hooks/useApprovalRequests";
import { useCompanyData } from "@/hooks/useCompanyData";
import { AttendanceApprovalRequest } from "@/types/approval";
import { CheckCircle, XCircle, Clock, MapPin, Edit, AlertCircle } from "lucide-react";
import { format } from "date-fns";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AttendanceApprovalProps {
  user: User;
}

export const AttendanceApproval = ({ user }: AttendanceApprovalProps) => {
  const { currentCompany } = useCompanyData();
  const { requests, isLoading, fetchRequests, processApproval } = useApprovalRequests(
    { id: user.id },
    currentCompany ? { id: currentCompany.id } : null
  );
  
  const [selectedRequest, setSelectedRequest] = useState<AttendanceApprovalRequest | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [action, setAction] = useState<'approved' | 'rejected' | null>(null);
  const [comments, setComments] = useState('');

  useEffect(() => {
    if (currentCompany) {
      fetchRequests();
    }
  }, [currentCompany, fetchRequests]);

  const handleApprove = (request: AttendanceApprovalRequest) => {
    setSelectedRequest(request);
    setAction('approved');
    setComments('');
    setIsDialogOpen(true);
  };

  const handleReject = (request: AttendanceApprovalRequest) => {
    setSelectedRequest(request);
    setAction('rejected');
    setComments('');
    setIsDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedRequest || !action) return;

    await processApproval(selectedRequest.id, action, comments);
    setIsDialogOpen(false);
    setSelectedRequest(null);
    setAction(null);
    setComments('');
    fetchRequests();
  };

  const getRequestTypeLabel = (type: string) => {
    switch (type) {
      case 'location_request':
        return 'Location Request';
      case 'time_amendment':
        return 'Time Amendment';
      case 'late_arrival':
        return 'Late Arrival';
      case 'early_departure':
        return 'Early Departure';
      default:
        return type;
    }
  };

  const getRequestTypeIcon = (type: string) => {
    switch (type) {
      case 'location_request':
        return <MapPin className="w-4 h-4" />;
      case 'time_amendment':
        return <Edit className="w-4 h-4" />;
      case 'late_arrival':
        return <Clock className="w-4 h-4" />;
      case 'early_departure':
        return <Clock className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending</Badge>;
      case 'approved':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Approved</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Rejected</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (!currentCompany) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Attendance Approval</CardTitle>
          <CardDescription>Review and approve attendance requests</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-gray-600">Please select a company to view approval requests.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Attendance Approval</CardTitle>
            <CardDescription>Review and approve attendance requests</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-gray-600">Loading approval requests...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const otherRequests = requests.filter(r => r.status !== 'pending');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance Approval</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Review and approve attendance-related requests from employees
        </p>
      </div>

      {/* Pending Requests */}
      {pendingRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Requests ({pendingRequests.length})</CardTitle>
            <CardDescription>Requests awaiting your approval</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingRequests.map((request) => (
                <Card key={request.id} className="border-l-4 border-l-yellow-500">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getRequestTypeIcon(request.request_type)}
                          <h3 className="font-semibold">{getRequestTypeLabel(request.request_type)}</h3>
                          {getStatusBadge(request.status)}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          Requested on {format(new Date(request.created_at), 'MMM dd, yyyy HH:mm')}
                        </p>
                        {request.request_data && (
                          <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                            <pre className="whitespace-pre-wrap">{JSON.stringify(request.request_data, null, 2)}</pre>
                          </div>
                        )}
                        {request.reason && (
                          <p className="text-sm text-gray-600 mt-2">
                            <strong>Reason:</strong> {request.reason}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleApprove(request)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleReject(request)}
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Other Requests */}
      {otherRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Processed Requests</CardTitle>
            <CardDescription>Previously approved or rejected requests</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {otherRequests.map((request) => (
                <Card key={request.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getRequestTypeIcon(request.request_type)}
                          <h3 className="font-semibold">{getRequestTypeLabel(request.request_type)}</h3>
                          {getStatusBadge(request.status)}
                        </div>
                        <p className="text-sm text-gray-600">
                          {request.status === 'approved' ? 'Approved' : 'Rejected'} on{' '}
                          {request.completed_at
                            ? format(new Date(request.completed_at), 'MMM dd, yyyy HH:mm')
                            : format(new Date(request.updated_at), 'MMM dd, yyyy HH:mm')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {requests.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <p className="text-gray-600">No approval requests found.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Approval Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {action === 'approved' ? 'Approve Request' : 'Reject Request'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedRequest && (
              <div>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Request Type:</strong> {getRequestTypeLabel(selectedRequest.request_type)}
                </p>
                {selectedRequest.reason && (
                  <p className="text-sm text-gray-600 mb-2">
                    <strong>Reason:</strong> {selectedRequest.reason}
                  </p>
                )}
              </div>
            )}
            <div>
              <Label htmlFor="comments">Comments (Optional)</Label>
              <Textarea
                id="comments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Add any comments about your decision..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirmAction}
              variant={action === 'approved' ? 'default' : 'destructive'}
              className={action === 'approved' ? 'bg-green-600 hover:bg-green-700' : ''}
            >
              {action === 'approved' ? 'Approve' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

