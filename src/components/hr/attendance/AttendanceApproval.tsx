
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  CheckCircle, 
  XCircle, 
  Clock,
  MapPin,
  User,
  Calendar,
  MessageSquare,
  AlertTriangle,
  Settings
} from "lucide-react";
import { useApprovalRequests } from "@/hooks/useApprovalRequests";
import { useAdminEmployees } from "@/hooks/useAdminEmployees";
import { useCompanyData } from "@/hooks/useCompanyData";
import { AttendanceApprovalRequest } from "@/types/approval";
import { ApprovalWorkflowSetup } from "./ApprovalWorkflowSetup";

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

export const AttendanceApproval = ({ user }: AttendanceApprovalProps) => {
  const { currentCompany } = useCompanyData();
  const { employees } = useAdminEmployees(true, currentCompany, user);
  const { requests, isLoading, processApproval } = useApprovalRequests(user, currentCompany);
  
  const [selectedRequest, setSelectedRequest] = useState<AttendanceApprovalRequest | null>(null);
  const [approvalComment, setApprovalComment] = useState("");
  const [activeTab, setActiveTab] = useState("pending");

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
      case 'location_request': return <MapPin className="w-4 h-4" />;
      case 'time_amendment': return <Clock className="w-4 h-4" />;
      case 'late_arrival': return <AlertTriangle className="w-4 h-4" />;
      case 'early_departure': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'location_request': return 'Location Approval';
      case 'time_amendment': return 'Time Amendment';
      case 'late_arrival': return 'Late Arrival';
      case 'early_departure': return 'Early Departure';
      default: return type;
    }
  };

  const getEmployeeName = (userId: string) => {
    const employee = employees.find(emp => emp.id === userId);
    return employee?.name || 'Unknown Employee';
  };

  const handleApproval = async (requestId: string, action: 'approved' | 'rejected') => {
    await processApproval(requestId, action, approvalComment);
    setSelectedRequest(null);
    setApprovalComment("");
  };

  const pendingRequests = requests.filter(req => req.status === 'pending');
  const processedRequests = requests.filter(req => req.status !== 'pending');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Attendance Approvals</h2>
        <p className="text-gray-600 dark:text-gray-400">Review and approve attendance-related requests</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="pending" className="flex items-center space-x-2">
            <Clock className="w-4 h-4" />
            <span>Pending ({pendingRequests.length})</span>
          </TabsTrigger>
          <TabsTrigger value="processed" className="flex items-center space-x-2">
            <CheckCircle className="w-4 h-4" />
            <span>Processed ({processedRequests.length})</span>
          </TabsTrigger>
          <TabsTrigger value="setup" className="flex items-center space-x-2">
            <Settings className="w-4 h-4" />
            <span>Workflow Setup</span>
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
                          {getTypeIcon(request.request_type)}
                          <span className="font-medium text-gray-900 dark:text-gray-100">
                            {getTypeLabel(request.request_type)}
                          </span>
                        </div>
                        <Badge className={getStatusColor(request.status)}>
                          Step {request.current_step}
                        </Badge>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 text-sm">
                          <User className="w-3 h-3 text-gray-500" />
                          <span className="text-gray-600 dark:text-gray-400">
                            {getEmployeeName(request.requester_user_id)}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm">
                          <Calendar className="w-3 h-3 text-gray-500" />
                          <span className="text-gray-600 dark:text-gray-400">
                            {new Date(request.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-700 dark:text-gray-300 mt-2 line-clamp-2">
                        {request.reason || 'No reason provided'}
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
                        {getTypeLabel(selectedRequest.request_type)}
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div><strong>Employee:</strong> {getEmployeeName(selectedRequest.requester_user_id)}</div>
                        <div><strong>Current Step:</strong> {selectedRequest.current_step}</div>
                        <div><strong>Requested:</strong> {new Date(selectedRequest.created_at).toLocaleString()}</div>
                      </div>
                    </div>

                    <div>
                      <Label>Reason</Label>
                      <p className="text-sm text-gray-700 dark:text-gray-300 mt-1 p-3 bg-gray-50 dark:bg-gray-800 rounded">
                        {selectedRequest.reason || 'No reason provided'}
                      </p>
                    </div>

                    {/* Request Data */}
                    <div>
                      <Label>Request Details</Label>
                      <div className="text-sm text-gray-700 dark:text-gray-300 mt-1 p-3 bg-gray-50 dark:bg-gray-800 rounded">
                        <pre className="whitespace-pre-wrap">
                          {JSON.stringify(selectedRequest.request_data, null, 2)}
                        </pre>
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
                        onClick={() => handleApproval(selectedRequest.id, 'approved')}
                        className="flex-1 bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button 
                        onClick={() => handleApproval(selectedRequest.id, 'rejected')}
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
                        {getTypeIcon(request.request_type)}
                        <span className="font-medium text-gray-900 dark:text-gray-100">
                          {getTypeLabel(request.request_type)}
                        </span>
                      </div>
                      <Badge className={getStatusColor(request.status)}>
                        {request.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                      <div className="flex items-center space-x-2">
                        <User className="w-3 h-3 text-gray-500" />
                        <span className="text-gray-600 dark:text-gray-400">
                          {getEmployeeName(request.requester_user_id)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-3 h-3 text-gray-500" />
                        <span className="text-gray-600 dark:text-gray-400">
                          {new Date(request.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
                      {request.reason || 'No reason provided'}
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

        <TabsContent value="setup">
          <ApprovalWorkflowSetup user={user} currentCompany={currentCompany} />
        </TabsContent>
      </Tabs>
    </div>
  );
};
