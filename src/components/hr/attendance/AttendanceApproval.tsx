
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  CheckCircle, 
  XCircle, 
  Clock,
  MapPin,
  User,
  Calendar,
  MessageSquare,
  AlertTriangle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface AttendanceApprovalProps {
  user: User;
}

interface ApprovalRequest {
  id: string;
  employee: string;
  type: 'location' | 'amendment' | 'late_arrival' | 'early_departure';
  date: string;
  time: string;
  location?: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  details: any;
}

export const AttendanceApproval = ({ user }: AttendanceApprovalProps) => {
  const { toast } = useToast();
  
  const [approvalRequests, setApprovalRequests] = useState<ApprovalRequest[]>([
    {
      id: "1",
      employee: "John Doe",
      type: "location",
      date: "2024-01-15",
      time: "09:30",
      location: "Client Site - ABC Corp",
      reason: "Meeting with client for project requirements",
      status: "pending",
      requestedAt: "2024-01-15 08:45",
      details: {
        originalLocation: "Main Office",
        requestedLocation: "Client Site - ABC Corp",
        coordinates: { lat: 3.1500, lng: 101.7000 }
      }
    },
    {
      id: "2",
      employee: "Jane Smith",
      type: "amendment",
      date: "2024-01-14",
      time: "17:30",
      reason: "Forgot to clock out yesterday due to emergency call",
      status: "pending",
      requestedAt: "2024-01-15 09:00",
      details: {
        originalClockOut: null,
        requestedClockOut: "17:30",
        missedClockOut: true
      }
    },
    {
      id: "3",
      employee: "Mike Chen",
      type: "late_arrival",
      date: "2024-01-15",
      time: "09:45",
      reason: "Traffic jam due to road construction",
      status: "approved",
      requestedAt: "2024-01-15 09:50",
      details: {
        scheduledTime: "09:00",
        actualTime: "09:45",
        delay: 45
      }
    }
  ]);

  const [selectedRequest, setSelectedRequest] = useState<ApprovalRequest | null>(null);
  const [approvalComment, setApprovalComment] = useState("");

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'approved': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'location': return <MapPin className="w-4 h-4" />;
      case 'amendment': return <Clock className="w-4 h-4" />;
      case 'late_arrival': return <AlertTriangle className="w-4 h-4" />;
      case 'early_departure': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'location': return 'Location Approval';
      case 'amendment': return 'Time Amendment';
      case 'late_arrival': return 'Late Arrival';
      case 'early_departure': return 'Early Departure';
      default: return type;
    }
  };

  const handleApproval = (requestId: string, action: 'approve' | 'reject') => {
    setApprovalRequests(prev => 
      prev.map(req => 
        req.id === requestId 
          ? { ...req, status: action === 'approve' ? 'approved' : 'rejected' }
          : req
      )
    );

    toast({
      title: `Request ${action === 'approve' ? 'Approved' : 'Rejected'}`,
      description: `The request has been ${action === 'approve' ? 'approved' : 'rejected'} successfully.`
    });

    setSelectedRequest(null);
    setApprovalComment("");
  };

  const pendingRequests = approvalRequests.filter(req => req.status === 'pending');
  const processedRequests = approvalRequests.filter(req => req.status !== 'pending');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Attendance Approvals</h2>
        <p className="text-gray-600 dark:text-gray-400">Review and approve attendance-related requests</p>
      </div>

      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList>
          <TabsTrigger value="pending" className="flex items-center space-x-2">
            <Clock className="w-4 h-4" />
            <span>Pending ({pendingRequests.length})</span>
          </TabsTrigger>
          <TabsTrigger value="processed" className="flex items-center space-x-2">
            <CheckCircle className="w-4 h-4" />
            <span>Processed ({processedRequests.length})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pending Requests List */}
            <Card>
              <CardHeader>
                <CardTitle>Pending Approvals</CardTitle>
                <CardDescription>Requests awaiting your approval</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingRequests.map((request) => (
                    <div 
                      key={request.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                        selectedRequest?.id === request.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-950' : ''
                      }`}
                      onClick={() => setSelectedRequest(request)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getTypeIcon(request.type)}
                          <span className="font-medium text-gray-900 dark:text-gray-100">
                            {getTypeLabel(request.type)}
                          </span>
                        </div>
                        <Badge className={getStatusColor(request.status)}>
                          {request.status}
                        </Badge>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 text-sm">
                          <User className="w-3 h-3 text-gray-500" />
                          <span className="text-gray-600 dark:text-gray-400">{request.employee}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm">
                          <Calendar className="w-3 h-3 text-gray-500" />
                          <span className="text-gray-600 dark:text-gray-400">{request.date} at {request.time}</span>
                        </div>
                        {request.location && (
                          <div className="flex items-center space-x-2 text-sm">
                            <MapPin className="w-3 h-3 text-gray-500" />
                            <span className="text-gray-600 dark:text-gray-400">{request.location}</span>
                          </div>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-700 dark:text-gray-300 mt-2 line-clamp-2">
                        {request.reason}
                      </p>
                    </div>
                  ))}
                  
                  {pendingRequests.length === 0 && (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      <CheckCircle className="w-8 h-8 mx-auto mb-2" />
                      <p>No pending approvals</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Request Details & Approval */}
            <Card>
              <CardHeader>
                <CardTitle>Request Details</CardTitle>
                <CardDescription>Review and approve/reject the selected request</CardDescription>
              </CardHeader>
              <CardContent>
                {selectedRequest ? (
                  <div className="space-y-4">
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                      <h4 className="font-semibold mb-2 text-gray-900 dark:text-gray-100">
                        {getTypeLabel(selectedRequest.type)}
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div><strong>Employee:</strong> {selectedRequest.employee}</div>
                        <div><strong>Date:</strong> {selectedRequest.date}</div>
                        <div><strong>Time:</strong> {selectedRequest.time}</div>
                        {selectedRequest.location && (
                          <div><strong>Location:</strong> {selectedRequest.location}</div>
                        )}
                        <div><strong>Requested:</strong> {selectedRequest.requestedAt}</div>
                      </div>
                    </div>

                    <div>
                      <Label>Reason</Label>
                      <p className="text-sm text-gray-700 dark:text-gray-300 mt-1 p-3 bg-gray-50 dark:bg-gray-800 rounded">
                        {selectedRequest.reason}
                      </p>
                    </div>

                    {/* Additional Details */}
                    <div>
                      <Label>Additional Details</Label>
                      <div className="text-sm text-gray-700 dark:text-gray-300 mt-1 p-3 bg-gray-50 dark:bg-gray-800 rounded">
                        {selectedRequest.type === 'location' && (
                          <div>
                            <p><strong>Original Location:</strong> {selectedRequest.details.originalLocation}</p>
                            <p><strong>Requested Location:</strong> {selectedRequest.details.requestedLocation}</p>
                          </div>
                        )}
                        {selectedRequest.type === 'amendment' && (
                          <div>
                            <p><strong>Original Clock Out:</strong> {selectedRequest.details.originalClockOut || 'Not recorded'}</p>
                            <p><strong>Requested Clock Out:</strong> {selectedRequest.details.requestedClockOut}</p>
                          </div>
                        )}
                        {selectedRequest.type === 'late_arrival' && (
                          <div>
                            <p><strong>Scheduled Time:</strong> {selectedRequest.details.scheduledTime}</p>
                            <p><strong>Actual Time:</strong> {selectedRequest.details.actualTime}</p>
                            <p><strong>Delay:</strong> {selectedRequest.details.delay} minutes</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="comment">Approval Comment (Optional)</Label>
                      <Textarea
                        id="comment"
                        value={approvalComment}
                        onChange={(e) => setApprovalComment(e.target.value)}
                        placeholder="Add a comment for this approval decision..."
                        className="mt-1"
                      />
                    </div>

                    <div className="flex space-x-3">
                      <Button 
                        onClick={() => handleApproval(selectedRequest.id, 'approve')}
                        className="flex-1 bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button 
                        onClick={() => handleApproval(selectedRequest.id, 'reject')}
                        variant="destructive"
                        className="flex-1"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <MessageSquare className="w-8 h-8 mx-auto mb-2" />
                    <p>Select a request to view details</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="processed">
          <Card>
            <CardHeader>
              <CardTitle>Processed Requests</CardTitle>
              <CardDescription>Previously approved or rejected requests</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {processedRequests.map((request) => (
                  <div key={request.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {getTypeIcon(request.type)}
                        <span className="font-medium text-gray-900 dark:text-gray-100">
                          {getTypeLabel(request.type)}
                        </span>
                      </div>
                      <Badge className={getStatusColor(request.status)}>
                        {request.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                      <div className="flex items-center space-x-2">
                        <User className="w-3 h-3 text-gray-500" />
                        <span className="text-gray-600 dark:text-gray-400">{request.employee}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-3 h-3 text-gray-500" />
                        <span className="text-gray-600 dark:text-gray-400">{request.date} at {request.time}</span>
                      </div>
                      {request.location && (
                        <div className="flex items-center space-x-2">
                          <MapPin className="w-3 h-3 text-gray-500" />
                          <span className="text-gray-600 dark:text-gray-400">{request.location}</span>
                        </div>
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
                      {request.reason}
                    </p>
                  </div>
                ))}
                
                {processedRequests.length === 0 && (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <MessageSquare className="w-8 h-8 mx-auto mb-2" />
                    <p>No processed requests</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
