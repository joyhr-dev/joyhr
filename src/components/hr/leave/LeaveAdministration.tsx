
import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LeaveFilters } from "./LeaveFilters";
import { LeaveRequestsList } from "./LeaveRequestsList";
import { EmployeeLeaveManagement } from "./EmployeeLeaveManagement";
import { CreateLeaveRequestDialog } from "./CreateLeaveRequestDialog";
import { useCompanyData } from "@/hooks/useCompanyData";
import { useLeaveManagement } from "@/hooks/useLeaveManagement";
import { LeaveRequest } from "@/types/leave";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveAdministrationProps {
  user: User;
}

export const LeaveAdministration = ({ user }: LeaveAdministrationProps) => {
  const { currentCompany } = useCompanyData();
  const { leaveRequests, fetchLeaveRequests, isLoading } = useLeaveManagement();
  const canAmendLeaves = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';
  const [activeTab, setActiveTab] = useState("leave-requests");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  useEffect(() => {
    if (currentCompany?.id) {
      fetchLeaveRequests();
    }
  }, [currentCompany?.id, fetchLeaveRequests]);

  const handleNewRequest = () => {
    setIsCreateDialogOpen(true);
  };

  const handleCreateSuccess = () => {
    // Refresh the leave requests list
    fetchLeaveRequests();
  };

  if (!canAmendLeaves) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">You don't have permission to access leave administration.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold">Leave Administration</h3>
        <p className="text-gray-600">Manage leave requests and employee leave entitlements</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="leave-requests" className="flex items-center space-x-2">
            <span>Leave Requests</span>
          </TabsTrigger>
          <TabsTrigger value="employee-leaves" className="flex items-center space-x-2">
            <span>Employee Leave Management</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="leave-requests" className="mt-6">
          <div className="space-y-6">
            <LeaveFilters 
              onRefresh={() => fetchLeaveRequests()} 
              onNewRequest={handleNewRequest}
            />
            <LeaveRequestsList 
              requests={leaveRequests} 
              canAmendLeaves={canAmendLeaves}
              isLoading={isLoading}
              onRefresh={() => fetchLeaveRequests()}
            />
          </div>
        </TabsContent>

        <TabsContent value="employee-leaves" className="mt-6">
          <EmployeeLeaveManagement />
        </TabsContent>
      </Tabs>

      {/* Create Leave Request Dialog */}
      <CreateLeaveRequestDialog
        isOpen={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
        onSuccess={handleCreateSuccess}
      />
    </div>
  );
};
