
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Calendar as CalendarIcon, 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Edit,
  Filter,
  Download,
  Eye,
  BarChart3
} from "lucide-react";
import { cn } from "@/lib/utils";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveManagementProps {
  user: User;
}

// Mock leave data
const mockLeaves = [
  { id: "1", employee: "John Doe", type: "Annual", startDate: "2024-06-20", endDate: "2024-06-24", days: 5, status: "approved", reason: "Family vacation" },
  { id: "2", employee: "Jane Smith", type: "Sick", startDate: "2024-06-18", endDate: "2024-06-18", days: 1, status: "pending", reason: "Medical appointment" },
  { id: "3", employee: "Mike Chen", type: "Annual", startDate: "2024-06-25", endDate: "2024-06-30", days: 6, status: "rejected", reason: "Holiday trip" },
  { id: "4", employee: "Sarah Johnson", type: "Maternity", startDate: "2024-07-01", endDate: "2024-09-30", days: 90, status: "approved", reason: "Maternity leave" },
];

export const LeaveManagement = ({ user }: LeaveManagementProps) => {
  const [viewMode, setViewMode] = useState<"self" | "company">("self");
  const [activeSubTab, setActiveSubTab] = useState("dashboard");
  const [calendarView, setCalendarView] = useState<"month" | "year" | "list">("month");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const canViewCompany = user.role === 'company_admin' || user.role === 'hr_admin';
  const canAmendLeaves = user.role === 'company_admin' || user.role === 'hr_admin';

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'rejected':
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with View Toggle */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Leave Management</h2>
          <p className="text-gray-600">Manage and track leave requests</p>
        </div>
        
        {canViewCompany && (
          <div className="flex items-center space-x-2">
            <Label htmlFor="view-mode">View:</Label>
            <Select value={viewMode} onValueChange={(value: "self" | "company") => setViewMode(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="self">Self</SelectItem>
                <SelectItem value="company">Company</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Quick Stats Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <CalendarIcon className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Leave Balance</p>
                <p className="text-xl font-bold text-gray-900">18 days</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Approved</p>
                <p className="text-xl font-bold text-gray-900">
                  {viewMode === "self" ? "2" : "12"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="w-4 h-4 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-xl font-bold text-gray-900">
                  {viewMode === "self" ? "1" : "3"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">This Month</p>
                <p className="text-xl font-bold text-gray-900">
                  {viewMode === "self" ? "5 days" : "24 requests"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Leave Management Tabs */}
      <Card>
        <CardHeader>
          <Tabs value={activeSubTab} onValueChange={setActiveSubTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="administration">Administration</TabsTrigger>
              <TabsTrigger value="configuration">Configuration</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>

        <CardContent>
          <Tabs value={activeSubTab} onValueChange={setActiveSubTab}>
            <TabsContent value="dashboard" className="mt-0">
              <div className="space-y-6">
                {/* Recent Leave Requests */}
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">Recent Leave Requests</h3>
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      View All
                    </Button>
                  </div>
                  
                  <div className="space-y-3">
                    {mockLeaves.slice(0, 3).map((leave) => (
                      <div key={leave.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                            {leave.employee.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <p className="font-medium">{leave.employee}</p>
                            <p className="text-sm text-gray-600">{leave.type} Leave • {leave.days} days</p>
                            <p className="text-xs text-gray-500">{leave.startDate} to {leave.endDate}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusColor(leave.status)}>
                            {getStatusIcon(leave.status)}
                            <span className="ml-1 capitalize">{leave.status}</span>
                          </Badge>
                          {canAmendLeaves && (
                            <Button variant="ghost" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="administration" className="mt-0">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Leave Administration</h3>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      <Filter className="w-4 h-4 mr-2" />
                      Filter
                    </Button>
                    <Button size="sm">
                      New Request
                    </Button>
                  </div>
                </div>

                <div className="border rounded-lg">
                  <div className="p-4 border-b bg-gray-50">
                    <div className="grid grid-cols-6 gap-4 text-sm font-medium text-gray-600">
                      <div>Employee</div>
                      <div>Type</div>
                      <div>Duration</div>
                      <div>Dates</div>
                      <div>Status</div>
                      <div>Actions</div>
                    </div>
                  </div>
                  
                  <div className="divide-y">
                    {mockLeaves.map((leave) => (
                      <div key={leave.id} className="p-4 grid grid-cols-6 gap-4 items-center">
                        <div>{leave.employee}</div>
                        <div>{leave.type}</div>
                        <div>{leave.days} days</div>
                        <div className="text-sm text-gray-600">
                          {leave.startDate} to {leave.endDate}
                        </div>
                        <div>
                          <Badge className={getStatusColor(leave.status)}>
                            {getStatusIcon(leave.status)}
                            <span className="ml-1 capitalize">{leave.status}</span>
                          </Badge>
                        </div>
                        <div className="flex space-x-1">
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          {canAmendLeaves && (
                            <Button variant="ghost" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="configuration" className="mt-0">
              <div className="space-y-6">
                <h3 className="text-lg font-semibold">Leave Configuration</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Leave Types</CardTitle>
                      <CardDescription>Configure available leave types</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span>Annual Leave</span>
                          <Badge variant="secondary">21 days</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Sick Leave</span>
                          <Badge variant="secondary">14 days</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Personal Leave</span>
                          <Badge variant="secondary">5 days</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Approval Workflow</CardTitle>
                      <CardDescription>Configure approval processes</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span>Direct Manager</span>
                          <Badge variant="outline">Required</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>HR Review</span>
                          <Badge variant="outline">Optional</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Auto-approve &lt; 3 days</span>
                          <Badge variant="outline">Enabled</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="reports" className="mt-0">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Reports Generation</h3>
                  <Button>
                    <Download className="w-4 h-4 mr-2" />
                    Export Report
                  </Button>
                </div>

                {/* Report Filters */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Report Filters</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="employee-filter">Employees</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select employees" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Employees</SelectItem>
                            <SelectItem value="department">By Department</SelectItem>
                            <SelectItem value="individual">Individual</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label htmlFor="date-from">Date From</Label>
                        <Input type="date" />
                      </div>
                      
                      <div>
                        <Label htmlFor="date-to">Date To</Label>
                        <Input type="date" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Sample Report Data */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center">
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Leave Statistics
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">45</div>
                        <div className="text-sm text-gray-600">Total Requests</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">87%</div>
                        <div className="text-sm text-gray-600">Approval Rate</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">8.5</div>
                        <div className="text-sm text-gray-600">Avg Days/Request</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Calendar Overview */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Leave Calendar Overview</CardTitle>
            <div className="flex space-x-2">
              <Select value={calendarView} onValueChange={(value: "month" | "year" | "list") => setCalendarView(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="month">Monthly</SelectItem>
                  <SelectItem value="year">Yearly</SelectItem>
                  <SelectItem value="list">List View</SelectItem>
                </SelectContent>
              </Select>
              {canAmendLeaves && (
                <Button variant="outline" size="sm">
                  <Edit className="w-4 h-4 mr-2" />
                  Amend Leave
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {calendarView === "month" && (
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-md border w-full"
            />
          )}
          
          {calendarView === "list" && (
            <div className="space-y-2">
              {mockLeaves.map((leave) => (
                <div key={leave.id} className="flex items-center justify-between p-3 border rounded">
                  <div>
                    <span className="font-medium">{leave.employee}</span>
                    <span className="text-gray-600 ml-2">• {leave.type} Leave</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {leave.startDate} - {leave.endDate}
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {calendarView === "year" && (
            <div className="text-center py-8 text-gray-500">
              <CalendarIcon className="w-12 h-12 mx-auto mb-2" />
              <p>Year view coming soon...</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
