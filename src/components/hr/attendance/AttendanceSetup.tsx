import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  MapPin, 
  Fingerprint, 
  Clock,
  Settings,
  Coffee,
  AlertCircle,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Company } from "@/types/company";
import { supabase } from "@/integrations/supabase/client";
import { GeofencingSetup, GeofenceLocation } from "./GeofencingSetup";
import { WorkHoursSetup } from "./WorkHoursSetup";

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
  currentCompany: Company;
  refreshCompanies: () => Promise<void>;
}

export const AttendanceSetup = ({ user, currentCompany, refreshCompanies }: AttendanceSetupProps) => {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  
  // Geofencing settings
  const [geofenceLocations, setGeofenceLocations] = useState<GeofenceLocation[]>([]);

  // Attendance settings
  const [attendanceSettings, setAttendanceSettings] = useState({
    biometricEnabled: true,
    autoClockOutEnabled: true,
    autoClockOutHours: "12",
    multipleClockInEnabled: true,
    breakTimeTracking: true,
    maxBreakDuration: "60",
    locationApprovalRequired: false,
    graceTimeMinutes: "15",
    lateNotificationEnabled: true,
    geofencingEnabled: true
  });

  useEffect(() => {
    if (currentCompany?.settings) {
      if (currentCompany.settings.attendance_settings) {
        setAttendanceSettings(prev => ({ ...prev, ...currentCompany.settings.attendance_settings }));
      }
      if (currentCompany.settings.geofence_locations) {
        setGeofenceLocations(currentCompany.settings.geofence_locations);
      }
    }
  }, [currentCompany]);

  const handleAttendanceSettingChange = (key: keyof typeof attendanceSettings, value: boolean | string) => {
    setAttendanceSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const saveSettings = async () => {
    setIsSaving(true);
    if (!currentCompany) {
      toast({
        title: "Error",
        description: "No company selected.",
        variant: "destructive",
      });
      setIsSaving(false);
      return;
    }

    const newCompanySettings = {
      ...currentCompany.settings,
      attendance_settings: attendanceSettings,
      geofence_locations: geofenceLocations,
    };

    const { error } = await supabase
      .from("companies")
      .update({ settings: newCompanySettings })
      .eq("id", currentCompany.id);

    setIsSaving(false);

    if (error) {
      toast({
        title: "Error Saving Settings",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Settings Saved",
        description: "Attendance settings have been saved successfully.",
      });
      await refreshCompanies();
    }
  };

  const mapboxToken = currentCompany?.settings?.mapbox_public_token || '';
  const googleMapsApiKey = currentCompany?.settings?.google_maps_api_key || '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Attendance Setup</h2>
        <p className="text-gray-600 dark:text-gray-400">Configure attendance tracking and security settings</p>
      </div>

      <Tabs defaultValue="work-hours" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          <TabsTrigger value="work-hours">Work Hours</TabsTrigger>
          <TabsTrigger value="geofencing">Geofencing</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="clocking">Clocking</TabsTrigger>
          <TabsTrigger value="breaks">Breaks</TabsTrigger>
        </TabsList>
        <TabsContent value="work-hours">
          <WorkHoursSetup currentCompany={currentCompany} />
        </TabsContent>
        <TabsContent value="geofencing">
          <GeofencingSetup
            attendanceSettings={attendanceSettings}
            geofenceLocations={geofenceLocations}
            onSettingChange={(key, value) => handleAttendanceSettingChange(key, value)}
            onLocationsChange={setGeofenceLocations}
            googleMapsApiKey={googleMapsApiKey}
          />
        </TabsContent>
        <TabsContent value="security">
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
                  checked={attendanceSettings.biometricEnabled}
                  onCheckedChange={(checked) => handleAttendanceSettingChange('biometricEnabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="locationApproval">Location Approval Required</Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Require approval for non-standard locations</p>
                </div>
                <Switch 
                  id="locationApproval"
                  checked={attendanceSettings.locationApprovalRequired}
                  onCheckedChange={(checked) => handleAttendanceSettingChange('locationApprovalRequired', checked)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="graceTime">Grace Time (minutes)</Label>
                <Input
                  id="graceTime"
                  type="number"
                  value={attendanceSettings.graceTimeMinutes}
                  onChange={(e) => handleAttendanceSettingChange('graceTimeMinutes', e.target.value)}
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
                  checked={attendanceSettings.lateNotificationEnabled}
                  onCheckedChange={(checked) => handleAttendanceSettingChange('lateNotificationEnabled', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="clocking">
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
                  checked={attendanceSettings.autoClockOutEnabled}
                  onCheckedChange={(checked) => handleAttendanceSettingChange('autoClockOutEnabled', checked)}
                />
              </div>

              {attendanceSettings.autoClockOutEnabled && (
                <div className="space-y-2">
                  <Label htmlFor="autoClockOutHours">Auto Clock Out After (hours)</Label>
                  <Input
                    id="autoClockOutHours"
                    type="number"
                    value={attendanceSettings.autoClockOutHours}
                    onChange={(e) => handleAttendanceSettingChange('autoClockOutHours', e.target.value)}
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
                  checked={attendanceSettings.multipleClockInEnabled}
                  onCheckedChange={(checked) => handleAttendanceSettingChange('multipleClockInEnabled', checked)}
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
        </TabsContent>
        <TabsContent value="breaks">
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
                  checked={attendanceSettings.breakTimeTracking}
                  onCheckedChange={(checked) => handleAttendanceSettingChange('breakTimeTracking', checked)}
                />
              </div>

              {attendanceSettings.breakTimeTracking && (
                <div className="space-y-2">
                  <Label htmlFor="maxBreakDuration">Maximum Break Duration (minutes)</Label>
                  <Input
                    id="maxBreakDuration"
                    type="number"
                    value={attendanceSettings.maxBreakDuration}
                    onChange={(e) => handleAttendanceSettingChange('maxBreakDuration', e.target.value)}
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
        </TabsContent>
      </Tabs>

      {/* Save Settings */}
      <div className="flex justify-end mt-6">
        <Button onClick={saveSettings} className="bg-green-600 hover:bg-green-700" disabled={isSaving}>
          {isSaving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Settings className="w-4 h-4 mr-2" />
          )}
          {isSaving ? 'Saving...' : 'Save All Settings'}
        </Button>
      </div>
    </div>
  );
};
