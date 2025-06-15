import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { GeofenceLocationList } from "./geofencing/GeofenceLocationList";
import { AddGeofenceForm } from "./geofencing/AddGeofenceForm";
import { GeofenceLocation } from "./geofencing/types";
import { AttendanceSettingsData } from "@/hooks/useAttendanceSettings";

// Re-export for compatibility with parent components for now.
export type { GeofenceLocation } from './geofencing/types';

interface GeofencingSetupProps {
  attendanceSettings: AttendanceSettingsData;
  geofenceLocations: GeofenceLocation[];
  onSettingChange: (key: keyof AttendanceSettingsData, value: boolean | string) => void;
  onLocationsChange: (locations: GeofenceLocation[]) => void;
  googleMapsApiKey: string;
}

export const GeofencingSetup = ({
  attendanceSettings,
  geofenceLocations,
  onSettingChange,
  onLocationsChange,
  googleMapsApiKey
}: GeofencingSetupProps) => {
  const { toast } = useToast();

  const handleLocationAdd = (location: GeofenceLocation) => {
    onLocationsChange([...geofenceLocations, location]);
    toast({
      title: "Location Added",
      description: `Geofence location "${location.name}" has been added successfully.`
    });
  };

  const handleLocationDelete = (id: string) => {
    onLocationsChange(geofenceLocations.filter(loc => loc.id !== id));
    toast({
      title: "Location Deleted",
      description: "Geofence location has been deleted successfully."
    });
  };

  const toggleLocationStatus = (id: string) => {
    onLocationsChange(geofenceLocations.map(loc => 
      loc.id === id ? { ...loc, isActive: !loc.isActive } : loc
    ));
    toast({
        title: "Location Status Updated",
        description: `Location status has been toggled.`
    });
  };

  return (
    <Card className="mt-4 hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MapPin className="w-5 h-5 text-green-600 dark:text-green-400" />
          <span>Geofencing Setup</span>
        </CardTitle>
        <CardDescription>Manage allowed locations for clock-in/out using an interactive map.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="geofencing">Enable Geofencing</Label>
          <Switch 
            id="geofencing"
            checked={attendanceSettings.geofencingEnabled}
            onCheckedChange={(checked) => onSettingChange('geofencingEnabled', checked)}
          />
        </div>

        {attendanceSettings.geofencingEnabled && (
          <>
            <GeofenceLocationList 
              locations={geofenceLocations}
              onDelete={handleLocationDelete}
              onToggleStatus={toggleLocationStatus}
            />
            <AddGeofenceForm
              googleMapsApiKey={googleMapsApiKey}
              locations={geofenceLocations}
              onLocationAdd={handleLocationAdd}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
};
