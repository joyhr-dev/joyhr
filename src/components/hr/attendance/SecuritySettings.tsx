
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Fingerprint } from "lucide-react";
import { AttendanceSettingsData } from "@/hooks/useAttendanceSettings";

interface SecuritySettingsProps {
  settings: AttendanceSettingsData;
  onSettingChange: (key: keyof AttendanceSettingsData, value: boolean | string) => void;
}

export const SecuritySettings = ({ settings, onSettingChange }: SecuritySettingsProps) => {
  return (
    <Card className="mt-4 hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Fingerprint className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <span>Security Settings</span>
        </CardTitle>
        <CardDescription>Configure authentication and security features</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="biometric">Biometric Authentication</Label>
            <p className="text-sm text-gray-500 dark:text-gray-400">Require fingerprint for clock-in/out</p>
          </div>
          <Switch 
            id="biometric"
            checked={settings.biometricEnabled}
            onCheckedChange={(checked) => onSettingChange('biometricEnabled', checked)}
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="locationApproval">Location Approval Required</Label>
            <p className="text-sm text-gray-500 dark:text-gray-400">Require approval for non-standard locations</p>
          </div>
          <Switch 
            id="locationApproval"
            checked={settings.locationApprovalRequired}
            onCheckedChange={(checked) => onSettingChange('locationApprovalRequired', checked)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="graceTime">Grace Time (minutes)</Label>
          <Input
            id="graceTime"
            type="number"
            value={settings.graceTimeMinutes}
            onChange={(e) => onSettingChange('graceTimeMinutes', e.target.value)}
            placeholder="15"
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="lateNotification">Late Arrival Notifications</Label>
            <p className="text-sm text-gray-500 dark:text-gray-400">Send alerts for late arrivals</p>
          </div>
          <Switch 
            id="lateNotification"
            checked={settings.lateNotificationEnabled}
            onCheckedChange={(checked) => onSettingChange('lateNotificationEnabled', checked)}
          />
        </div>
      </CardContent>
    </Card>
  );
};
