
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";

interface LeaveRequest {
  id: string;
  employee: string;
  type: string;
  dates: string;
  days: number;
  status: string;
  reason: string;
}

interface RecentRequestsCardProps {
  requests: LeaveRequest[];
}

export const RecentRequestsCard = ({ requests }: RecentRequestsCardProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Recent Requests</span>
          </div>
          <Button variant="outline" size="sm">
            View All
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {requests.map((request) => (
            <div key={request.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <p className="font-medium text-sm">{request.employee}</p>
                  <Badge className={getStatusColor(request.status)}>
                    {request.status}
                  </Badge>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  {request.type} • {request.dates} • {request.days} days
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  {request.reason}
                </p>
              </div>
              {request.status === "pending" && (
                <div className="flex space-x-1">
                  <Button size="sm" variant="outline" className="h-7 px-2">
                    Approve
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 px-2">
                    Reject
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
