
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, BarChart3, FileText, Calendar } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveReportsProps {
  user: User;
}

export const LeaveReports = ({ user }: LeaveReportsProps) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Leave Reports</h3>
          <p className="text-gray-600">Generate comprehensive leave reports and analytics</p>
        </div>
        <Button>
          <Download className="w-4 h-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Report Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center">
            <FileText className="w-4 h-4 mr-2" />
            Report Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="report-type">Report Type</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="summary">Summary Report</SelectItem>
                  <SelectItem value="detailed">Detailed Report</SelectItem>
                  <SelectItem value="department">Department Report</SelectItem>
                  <SelectItem value="trends">Trends Analysis</SelectItem>
                </SelectContent>
              </Select>
            </div>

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
              <Input type="date" id="date-from" />
            </div>
            
            <div>
              <Label htmlFor="date-to">Date To</Label>
              <Input type="date" id="date-to" />
            </div>
          </div>

          <div className="mt-4 flex justify-end space-x-2">
            <Button variant="outline">Reset Filters</Button>
            <Button>Generate Report</Button>
          </div>
        </CardContent>
      </Card>

      {/* Report Templates */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="text-base flex items-center">
              <BarChart3 className="w-4 h-4 mr-2 text-blue-600" />
              Leave Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Overview of all leave requests, approvals, and utilization rates
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Total Requests:</span>
                <span className="font-medium">45</span>
              </div>
              <div className="flex justify-between">
                <span>Approved:</span>
                <span className="font-medium text-green-600">39</span>
              </div>
              <div className="flex justify-between">
                <span>Pending:</span>
                <span className="font-medium text-yellow-600">3</span>
              </div>
              <div className="flex justify-between">
                <span>Rejected:</span>
                <span className="font-medium text-red-600">3</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="text-base flex items-center">
              <Calendar className="w-4 h-4 mr-2 text-green-600" />
              Department Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Leave patterns and utilization by department
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Engineering:</span>
                <span className="font-medium">71% utilization</span>
              </div>
              <div className="flex justify-between">
                <span>Marketing:</span>
                <span className="font-medium">80% utilization</span>
              </div>
              <div className="flex justify-between">
                <span>HR:</span>
                <span className="font-medium">72% utilization</span>
              </div>
              <div className="flex justify-between">
                <span>Finance:</span>
                <span className="font-medium">73% utilization</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="text-base flex items-center">
              <FileText className="w-4 h-4 mr-2 text-purple-600" />
              Trends Report
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Monthly and yearly leave trends and patterns
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Peak Month:</span>
                <span className="font-medium">December</span>
              </div>
              <div className="flex justify-between">
                <span>Growth Rate:</span>
                <span className="font-medium text-green-600">+12%</span>
              </div>
              <div className="flex justify-between">
                <span>Avg Duration:</span>
                <span className="font-medium">3.2 days</span>
              </div>
              <div className="flex justify-between">
                <span>Approval Rate:</span>
                <span className="font-medium">87%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center">
            <BarChart3 className="w-4 h-4 mr-2" />
            Quick Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">45</div>
              <div className="text-sm text-gray-600">Total Requests</div>
              <div className="text-xs text-green-600 mt-1">+8% from last month</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">87%</div>
              <div className="text-sm text-gray-600">Approval Rate</div>
              <div className="text-xs text-green-600 mt-1">+2% improvement</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">8.5</div>
              <div className="text-sm text-gray-600">Avg Days/Request</div>
              <div className="text-xs text-blue-600 mt-1">Stable</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">2.1</div>
              <div className="text-sm text-gray-600">Avg Response Time</div>
              <div className="text-xs text-red-600 mt-1">-0.3 days faster</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
