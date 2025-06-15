
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ManageableListSettings } from "@/components/hr/settings/sections/ManageableListSettings";
import { Activity } from "lucide-react";
import { AttendanceSettingsData } from "@/hooks/useAttendanceSettings";

interface WorkActivitiesSettingsProps {
  settings: AttendanceSettingsData;
  onSettingChange: (key: keyof AttendanceSettingsData, value: string[]) => void;
}

export const WorkActivitiesSettings = ({ settings, onSettingChange }: WorkActivitiesSettingsProps) => {
  return (
    <Card className="mt-4 hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <span>Work Activities Configuration</span>
        </CardTitle>
        <CardDescription>Configure available activities for employee clock-in</CardDescription>
      </CardHeader>
      <CardContent>
        <ManageableListSettings
          title="Work Activities"
          description="Manage the list of activities employees can select when clocking in"
          icon={Activity}
          items={settings.workActivities}
          onItemsChange={(items) => onSettingChange('workActivities', items)}
          placeholder="Add new work activity"
        />
      </CardContent>
    </Card>
  );
};
