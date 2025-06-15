
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Coffee, AlertCircle } from "lucide-react";
import { AttendanceSettingsData } from "@/hooks/useAttendanceSettings";

interface BreakSettingsProps {
  settings: AttendanceSettingsData;
  onSettingChange: (key: keyof AttendanceSettingsData, value: boolean | string) => void;
}

export const BreakSettings = ({ settings, onSettingChange }: BreakSettingsProps) => {
  return (
    <Card className="mt-4 hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Coffee className="w-5 h-5 text-orange-600 dark:text-orange-400" />
          <span>Break Time Settings</span>
        </CardTitle>
        <CardDescription>Configure break time tracking and limits</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="breakTracking">Break Time Tracking</Label>
            <p className="text-sm text-gray-500 dark:text-gray-400">Track employee break duration</p>
          </div>
          <Switch 
            id="breakTracking"
            checked={settings.breakTimeTracking}
            onCheckedChange={(checked) => onSettingChange('breakTimeTracking', checked)}
          />
        </div>

        {settings.breakTimeTracking && (
          <div className="space-y-2">
            <Label htmlFor="maxBreakDuration">Maximum Break Duration (minutes)</Label>
            <Input
              id="maxBreakDuration"
              type="number"
              value={settings.maxBreakDuration}
              onChange={(e) => onSettingChange('maxBreakDuration', e.target.value)}
              placeholder="60"
            />
          </div>
        )}

        <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Break Policy</p>
              <p className="text-xs text-blue-700 dark:text-blue-300">
                Break time is excluded from total work hours calculation
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
