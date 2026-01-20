
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Info, Settings, Workflow, Users, FileText } from "lucide-react";
import { MalaysianComplianceCard } from "./MalaysianComplianceCard";
import { LeaveTypesCard } from "./LeaveTypesCard";
import { ApprovalWorkflowCard } from "./ApprovalWorkflowCard";
import { GroupPolicyCard } from "./GroupPolicyCard";
import { ApprovalProfileCard } from "./ApprovalProfileCard";

interface LeaveConfigurationProps {
  user: {
    role: string;
  };
}

export const LeaveConfiguration = ({ user }: LeaveConfigurationProps) => {
  const [activeTab, setActiveTab] = useState("leave-info");

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold">Leave Management System</h3>
        <p className="text-gray-600">Configure leave types and approval workflows for Malaysian employees</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="leave-info" className="flex items-center space-x-2">
            <Info className="w-4 h-4" />
            <span>Leave Info</span>
          </TabsTrigger>
          <TabsTrigger value="leave-policy" className="flex items-center space-x-2">
            <Settings className="w-4 h-4" />
            <span>Leave Management</span>
          </TabsTrigger>
          <TabsTrigger value="approval-flow" className="flex items-center space-x-2">
            <Workflow className="w-4 h-4" />
            <span>Approval Flow</span>
          </TabsTrigger>
        </TabsList>

        {/* Leave Info Tab */}
        <TabsContent value="leave-info" className="space-y-6">
          <div className="grid gap-6">
            {/* Malaysian Compliance - Top Priority */}
            <MalaysianComplianceCard user={user} />
            
            {/* Company Leave Type Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <FileText className="w-4 h-4 mr-2" />
                  Company Leave Type Information
                </CardTitle>
                <CardDescription>
                  Overview of all leave types and their current configuration
                </CardDescription>
              </CardHeader>
              <CardContent>
                <LeaveTypesCard user={user} showAsInfo={true} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Leave Management Tab */}
        <TabsContent value="leave-policy" className="space-y-6">
          <div className="grid gap-6">
            {/* Leave Types Management */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <FileText className="w-4 h-4 mr-2" />
                  Leave Types Management
                </CardTitle>
                <CardDescription>
                  Manage system-generated leave types and create custom leave types with custom days allocation.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <LeaveTypesCard user={user} showAsInfo={false} />
              </CardContent>
            </Card>

            {/* Group Policy Management */}
            <GroupPolicyCard user={user} />
          </div>
        </TabsContent>

        {/* Approval Flow Tab */}
        <TabsContent value="approval-flow" className="space-y-6">
          <div className="grid gap-6">
            {/* Approval Workflow Management */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Workflow className="w-4 h-4 mr-2" />
                  Approval Workflow Management
                </CardTitle>
                <CardDescription>
                  Set up and configure approval workflows for leave requests
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ApprovalWorkflowCard user={user} />
              </CardContent>
            </Card>

            {/* Approval Profile Management */}
            <ApprovalProfileCard user={user} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
