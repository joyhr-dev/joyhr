
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Company } from "@/types/company";
import { GeofencingSetup } from "./GeofencingSetup";
import { WorkHoursSetup } from "./WorkHoursSetup";
import { SecuritySettings } from './SecuritySettings';
import { ClockingSettings } from './ClockingSettings';
import { BreakSettings } from './BreakSettings';
import { WorkActivitiesSettings } from './WorkActivitiesSettings';
import { useAttendanceSettings } from '@/hooks/useAttendanceSettings';
import { SaveSettingsButton } from "./SaveSettingsButton";
import { useCompanyData } from '@/hooks/useCompanyData';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface AttendanceSetupProps {
  user: User;
  currentCompany: Company | null;
}

export const AttendanceSetup = ({ user, currentCompany }: AttendanceSetupProps) => {
  const { refreshCompanies } = useCompanyData();
  const {
    isSaving,
    attendanceSettings,
    geofenceLocations,
    setGeofenceLocations,
    handleAttendanceSettingChange,
    saveSettings
  } = useAttendanceSettings(currentCompany, refreshCompanies);

  const googleMapsApiKey = currentCompany?.settings?.google_maps_api_key || '';

  if (!currentCompany) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Attendance Setup</h2>
          <p className="text-gray-600 dark:text-gray-400">Configure attendance tracking and security settings</p>
        </div>
        <div className="text-center py-8">
          <p className="text-gray-600 dark:text-gray-400">Please select a company to configure attendance settings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Attendance Setup</h2>
        <p className="text-gray-600 dark:text-gray-400">Configure attendance tracking and security settings</p>
      </div>

      <Tabs defaultValue="work-hours" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          <TabsTrigger value="work-hours">Work Hours</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="geofencing">Geofencing</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="clocking">Clocking</TabsTrigger>
          <TabsTrigger value="breaks">Breaks</TabsTrigger>
        </TabsList>
        <TabsContent value="work-hours">
          <WorkHoursSetup currentCompany={currentCompany} />
        </TabsContent>
        <TabsContent value="activities">
          <WorkActivitiesSettings
            settings={attendanceSettings}
            onSettingChange={handleAttendanceSettingChange}
          />
        </TabsContent>
        <TabsContent value="geofencing">
          <GeofencingSetup
            attendanceSettings={attendanceSettings}
            geofenceLocations={geofenceLocations}
            onSettingChange={handleAttendanceSettingChange}
            onLocationsChange={setGeofenceLocations}
            googleMapsApiKey={googleMapsApiKey}
          />
        </TabsContent>
        <TabsContent value="security">
          <SecuritySettings 
            settings={attendanceSettings}
            onSettingChange={handleAttendanceSettingChange}
          />
        </TabsContent>
        <TabsContent value="clocking">
          <ClockingSettings 
            settings={attendanceSettings}
            onSettingChange={handleAttendanceSettingChange}
          />
        </TabsContent>
        <TabsContent value="breaks">
          <BreakSettings 
            settings={attendanceSettings}
            onSettingChange={handleAttendanceSettingChange}
          />
        </TabsContent>
      </Tabs>

      {/* Save Settings */}
      <SaveSettingsButton isSaving={isSaving} onSave={saveSettings} />
    </div>
  );
};
