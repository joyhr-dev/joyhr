
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, Edit } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveConfigurationProps {
  user: User;
}

export const LeaveConfiguration = ({ user }: LeaveConfigurationProps) => {
  const canEditSettings = user.role === 'company_admin' || user.role === 'hr_admin';

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">Leave Configuration</h3>
        <p className="text-gray-600">Configure leave types, approval workflows, and policies</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center">
              <Settings className="w-4 h-4 mr-2" />
              Leave Types
            </CardTitle>
            <CardDescription>Configure available leave types and allocations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <span className="font-medium">Annual Leave</span>
                  <p className="text-sm text-gray-600">Yearly vacation allowance</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary">21 days</Badge>
                  {canEditSettings && (
                    <Button variant="ghost" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <span className="font-medium">Sick Leave</span>
                  <p className="text-sm text-gray-600">Medical leave allowance</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary">14 days</Badge>
                  {canEditSettings && (
                    <Button variant="ghost" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <span className="font-medium">Personal Leave</span>
                  <p className="text-sm text-gray-600">Personal time off</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary">5 days</Badge>
                  {canEditSettings && (
                    <Button variant="ghost" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <span className="font-medium">Maternity Leave</span>
                  <p className="text-sm text-gray-600">Maternity/Paternity leave</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary">90 days</Badge>
                  {canEditSettings && (
                    <Button variant="ghost" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              {canEditSettings && (
                <Button variant="outline" className="w-full">
                  Add New Leave Type
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Approval Workflow</CardTitle>
            <CardDescription>Configure approval processes and rules</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <span className="font-medium">Direct Manager Approval</span>
                  <p className="text-sm text-gray-600">Manager must approve requests</p>
                </div>
                <Badge variant="outline">Required</Badge>
              </div>

              <div className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <span className="font-medium">HR Review</span>
                  <p className="text-sm text-gray-600">HR department review</p>
                </div>
                <Badge variant="outline">Optional</Badge>
              </div>

              <div className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <span className="font-medium">Auto-approve Short Leave</span>
                  <p className="text-sm text-gray-600">Auto-approve requests under 3 days</p>
                </div>
                <Badge variant="outline">Enabled</Badge>
              </div>

              <div className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <span className="font-medium">Advance Notice</span>
                  <p className="text-sm text-gray-600">Minimum notice period</p>
                </div>
                <Badge variant="outline">7 days</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Leave Policies</CardTitle>
          <CardDescription>Configure company-wide leave policies</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="carry-over">Annual Leave Carry Over</Label>
                <Input
                  id="carry-over"
                  type="number"
                  defaultValue="5"
                  disabled={!canEditSettings}
                />
                <p className="text-sm text-gray-600 mt-1">Maximum days that can be carried to next year</p>
              </div>

              <div>
                <Label htmlFor="notice-period">Default Notice Period</Label>
                <Input
                  id="notice-period"
                  type="number"
                  defaultValue="7"
                  disabled={!canEditSettings}
                />
                <p className="text-sm text-gray-600 mt-1">Minimum days notice required</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="max-consecutive">Maximum Consecutive Days</Label>
                <Input
                  id="max-consecutive"
                  type="number"
                  defaultValue="15"
                  disabled={!canEditSettings}
                />
                <p className="text-sm text-gray-600 mt-1">Maximum consecutive leave days</p>
              </div>

              <div>
                <Label htmlFor="blackout-dates">Blackout Dates</Label>
                <Input
                  id="blackout-dates"
                  placeholder="e.g., Dec 24-31"
                  disabled={!canEditSettings}
                />
                <p className="text-sm text-gray-600 mt-1">Dates when leave is not allowed</p>
              </div>
            </div>
          </div>

          {canEditSettings && (
            <div className="mt-6 flex justify-end space-x-2">
              <Button variant="outline">Reset to Defaults</Button>
              <Button>Save Changes</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
