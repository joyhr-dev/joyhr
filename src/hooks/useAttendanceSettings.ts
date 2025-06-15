
import { useState, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { Company } from "@/types/company";
import { supabase } from "@/integrations/supabase/client";
import { GeofenceLocation } from '@/components/hr/attendance/geofencing/types';

export interface AttendanceSettingsData {
  biometricEnabled: boolean;
  autoClockOutEnabled: boolean;
  autoClockOutHours: string;
  multipleClockInEnabled: boolean;
  breakTimeTracking: boolean;
  maxBreakDuration: string;
  locationApprovalRequired: boolean;
  graceTimeMinutes: string;
  lateNotificationEnabled: boolean;
  geofencingEnabled: boolean;
  workActivities: string[];
}

const initialSettings: AttendanceSettingsData = {
  biometricEnabled: true,
  autoClockOutEnabled: true,
  autoClockOutHours: "12",
  multipleClockInEnabled: true,
  breakTimeTracking: true,
  maxBreakDuration: "60",
  locationApprovalRequired: false,
  graceTimeMinutes: "15",
  lateNotificationEnabled: true,
  geofencingEnabled: true,
  workActivities: [
    "General Work",
    "Meeting",
    "Project Development", 
    "Client Call",
    "Administrative Tasks",
    "Training"
  ]
};

export const useAttendanceSettings = (currentCompany: Company | null, refreshCompanies: () => Promise<void>) => {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [attendanceSettings, setAttendanceSettings] = useState<AttendanceSettingsData>(initialSettings);
  const [geofenceLocations, setGeofenceLocations] = useState<GeofenceLocation[]>([]);

  useEffect(() => {
    if (currentCompany?.settings) {
      if (currentCompany.settings.attendance_settings) {
        setAttendanceSettings(prev => ({ ...prev, ...currentCompany.settings.attendance_settings }));
      }
      if (currentCompany.settings.geofence_locations) {
        setGeofenceLocations(currentCompany.settings.geofence_locations);
      }
    } else {
        // Reset to default if no company or settings
        setAttendanceSettings(initialSettings);
        setGeofenceLocations([]);
    }
  }, [currentCompany]);

  const handleAttendanceSettingChange = (key: keyof AttendanceSettingsData, value: boolean | string | string[]) => {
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

  return {
    isSaving,
    attendanceSettings,
    geofenceLocations,
    setGeofenceLocations,
    handleAttendanceSettingChange,
    saveSettings
  };
};
