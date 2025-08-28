
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  Settings, 
  Info,
  AlertTriangle
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface PayrollSettingsProps {
  user: User;
}

export const PayrollSettings = ({ user }: PayrollSettingsProps) => {
  const [systemSettings, setSystemSettings] = useState({
    enableNotifications: true,
    autoBackup: true,
    auditLogging: true,
    dataRetention: "7"
  });

  const { toast } = useToast();

  const handleSaveSettings = () => {
    toast({
      title: "Settings Saved",
      description: "System settings have been updated successfully.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-amber-600 to-orange-800 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold text-white mb-2">Payroll System Settings</h2>
        <p className="text-amber-100">Configure system-wide payroll settings and preferences</p>
      </div>

      {/* System Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>System Preferences</span>
          </CardTitle>
          <CardDescription>Configure system-wide payroll settings and preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="enable-notifications">Enable Notifications</Label>
              <p className="text-sm text-gray-500">Send notifications for payroll events and updates</p>
            </div>
            <Switch
              id="enable-notifications"
              checked={systemSettings.enableNotifications}
              onCheckedChange={(checked) => setSystemSettings(prev => ({ ...prev, enableNotifications: checked }))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="auto-backup">Automatic Backup</Label>
              <p className="text-sm text-gray-500">Automatically backup payroll data</p>
            </div>
            <Switch
              id="auto-backup"
              checked={systemSettings.autoBackup}
              onCheckedChange={(checked) => setSystemSettings(prev => ({ ...prev, autoBackup: checked }))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="audit-logging">Audit Logging</Label>
              <p className="text-sm text-gray-500">Log all payroll activities for audit purposes</p>
            </div>
            <Switch
              id="audit-logging"
              checked={systemSettings.auditLogging}
              onCheckedChange={(checked) => setSystemSettings(prev => ({ ...prev, auditLogging: checked }))}
            />
          </div>

          <div>
            <Label htmlFor="data-retention">Data Retention (days)</Label>
            <Select 
              value={systemSettings.dataRetention} 
              onValueChange={(value) => setSystemSettings(prev => ({ ...prev, dataRetention: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 days</SelectItem>
                <SelectItem value="30">30 days</SelectItem>
                <SelectItem value="90">90 days</SelectItem>
                <SelectItem value="365">1 year</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Information Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Info className="w-5 h-5" />
            <span>System Settings Information</span>
          </CardTitle>
          <CardDescription>Configure system-wide payroll preferences and settings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">System Settings</h4>
            <div className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
              <p>• <strong>Notifications:</strong> Enable/disable payroll event notifications</p>
              <p>• <strong>Auto Backup:</strong> Configure automatic data backup settings</p>
              <p>• <strong>Audit Logging:</strong> Track all payroll activities for compliance</p>
              <p>• <strong>Data Retention:</strong> Set how long to keep payroll data</p>
            </div>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-3">
              Use the tabs above to access other payroll settings like schedule, design, and allowances.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Save Settings */}
      <div className="flex justify-end">
        <Button onClick={handleSaveSettings} className="flex items-center space-x-2">
          <Settings className="w-4 h-4" />
          <span>Save System Settings</span>
        </Button>
      </div>
    </div>
  );
};
