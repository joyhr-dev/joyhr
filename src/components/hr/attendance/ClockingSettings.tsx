
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Clock, AlertCircle } from "lucide-react";
import { AttendanceSettingsData } from "@/hooks/useAttendanceSettings";

interface ClockingSettingsProps {
  settings: AttendanceSettingsData;
  onSettingChange: (key: keyof AttendanceSettingsData, value: boolean | string) => void;
}

export const ClockingSettings = ({ settings, onSettingChange }: ClockingSettingsProps) => {
  return (
    <Card className="mt-4 hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Clock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          <span>Clock In/Out Settings</span>
        </CardTitle>
        <CardDescription>Configure clock-in and clock-out behavior</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="autoClockOut">Automatic Clock Out</Label>
            <p className="text-sm text-gray-500 dark:text-gray-400">Auto clock out after specified hours</p>
          </div>
          <Switch 
            id="autoClockOut"
            checked={settings.autoClockOutEnabled}
            onCheckedChange={(checked) => onSettingChange('autoClockOutEnabled', checked)}
          />
        </div>

        {settings.autoClockOutEnabled && (
          <div className="space-y-2">
            <Label htmlFor="autoClockOutHours">Auto Clock Out After (hours)</Label>
            <Input
              id="autoClockOutHours"
              type="number"
              value={settings.autoClockOutHours}
              onChange={(e) => onSettingChange('autoClockOutHours', e.target.value)}
              placeholder="12"
            />
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="multipleClockIn">Multiple Clock-ins</Label>
            <p className="text-sm text-gray-500 dark:text-gray-400">Allow activity changes with new clock-ins</p>
          </div>
          <Switch 
            id="multipleClockIn"
            checked={settings.multipleClockInEnabled}
            onCheckedChange={(checked) => onSettingChange('multipleClockInEnabled', checked)}
          />
        </div>

        <div className="bg-yellow-50 dark:bg-yellow-950 p-3 rounded-lg">
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">Note</p>
              <p className="text-xs text-yellow-700 dark:text-yellow-300">
                Work hours are calculated from first clock-in to final clock-out
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
