
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Calendar, AlertCircle } from "lucide-react";

export const LeaveQuickActions = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button className="h-auto p-4 flex flex-col items-center space-y-2">
            <FileText className="w-6 h-6" />
            <span>Request Leave</span>
          </Button>
          <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
            <Calendar className="w-6 h-6" />
            <span>View Calendar</span>
          </Button>
          <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
            <AlertCircle className="w-6 h-6" />
            <span>Leave Policies</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
