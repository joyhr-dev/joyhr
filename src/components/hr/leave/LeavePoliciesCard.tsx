
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeavePoliciesCardProps {
  user: User;
}

export const LeavePoliciesCard = ({ user }: LeavePoliciesCardProps) => {
  const canEditSettings = user.role === 'company_admin' || user.role === 'hr_admin';

  return (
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
  );
};
