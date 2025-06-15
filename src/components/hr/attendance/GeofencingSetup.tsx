
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export interface GeofenceLocation {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radius: number;
  isActive: boolean;
}

interface AttendanceSettings {
  geofencingEnabled: boolean;
}

interface GeofencingSetupProps {
  attendanceSettings: AttendanceSettings;
  geofenceLocations: GeofenceLocation[];
  onSettingChange: (key: 'geofencingEnabled', value: boolean) => void;
  onLocationsChange: (locations: GeofenceLocation[]) => void;
}

export const GeofencingSetup = ({
  attendanceSettings,
  geofenceLocations,
  onSettingChange,
  onLocationsChange
}: GeofencingSetupProps) => {
  const { toast } = useToast();
  const [newLocation, setNewLocation] = useState({
    name: "",
    address: "",
    latitude: "",
    longitude: "",
    radius: "50"
  });

  const handleLocationAdd = () => {
    if (!newLocation.name || !newLocation.address || !newLocation.latitude || !newLocation.longitude) {
      toast({
        title: "Validation Error",
        description: "Please fill in all location fields.",
        variant: "destructive"
      });
      return;
    }

    const location: GeofenceLocation = {
      id: Date.now().toString(),
      name: newLocation.name,
      address: newLocation.address,
      latitude: parseFloat(newLocation.latitude),
      longitude: parseFloat(newLocation.longitude),
      radius: parseInt(newLocation.radius),
      isActive: true
    };

    onLocationsChange([...geofenceLocations, location]);
    setNewLocation({
      name: "",
      address: "",
      latitude: "",
      longitude: "",
      radius: "50"
    });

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
  };

  return (
    <Card className="mt-4 hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MapPin className="w-5 h-5 text-green-600 dark:text-green-400" />
          <span>Geofencing Setup</span>
        </CardTitle>
        <CardDescription>Manage allowed locations for clock-in/out</CardDescription>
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
            <div className="space-y-3">
              {geofenceLocations.map((location) => (
                <div key={location.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-gray-100">{location.name}</h4>
                    <div className="flex items-center space-x-2">
                      <Switch 
                        checked={location.isActive}
                        onCheckedChange={() => toggleLocationStatus(location.id)}
                      />
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleLocationDelete(location.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{location.address}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-500">
                    Radius: {location.radius}m | {location.latitude}, {location.longitude}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-4 border-t">
              <Label>Add New Location</Label>
              <Input
                placeholder="Location name"
                value={newLocation.name}
                onChange={(e) => setNewLocation({...newLocation, name: e.target.value})}
              />
              <Input
                placeholder="Address"
                value={newLocation.address}
                onChange={(e) => setNewLocation({...newLocation, address: e.target.value})}
              />
              <div className="grid grid-cols-3 gap-2">
                <Input
                  placeholder="Latitude"
                  value={newLocation.latitude}
                  onChange={(e) => setNewLocation({...newLocation, latitude: e.target.value})}
                />
                <Input
                  placeholder="Longitude"
                  value={newLocation.longitude}
                  onChange={(e) => setNewLocation({...newLocation, longitude: e.target.value})}
                />
                <Input
                  placeholder="Radius (m)"
                  value={newLocation.radius}
                  onChange={(e) => setNewLocation({...newLocation, radius: e.target.value})}
                />
              </div>
              <Button onClick={handleLocationAdd} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Location
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
