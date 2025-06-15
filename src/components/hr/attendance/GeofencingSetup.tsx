
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { GeofenceMap } from "./GeofenceMap";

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
  const [mapboxToken, setMapboxToken] = useState(localStorage.getItem('mapboxToken') || '');
  const [newLocation, setNewLocation] = useState({
    name: "",
    address: "",
    latitude: "",
    longitude: "",
    radius: "50"
  });
  const [newLocationCoords, setNewLocationCoords] = useState<{latitude: number, longitude: number} | null>(null);

  useEffect(() => {
    if (mapboxToken) {
      localStorage.setItem('mapboxToken', mapboxToken);
    }
  }, [mapboxToken]);

  const handleMapClick = (coords: { latitude: number; longitude: number }) => {
    setNewLocation(prev => ({
      ...prev,
      latitude: coords.latitude.toFixed(6),
      longitude: coords.longitude.toFixed(6)
    }));
    setNewLocationCoords(coords);
  };

  const handleLocationInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewLocation(prev => ({...prev, [name]: value}));
    if ((name === 'latitude' || name === 'longitude')) {
      const lat = parseFloat(name === 'latitude' ? value : newLocation.latitude);
      const lng = parseFloat(name === 'longitude' ? value : newLocation.longitude);
      if(!isNaN(lat) && !isNaN(lng)){
          setNewLocationCoords({latitude: lat, longitude: lng});
      }
    }
  };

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
    setNewLocationCoords(null);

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
                    Radius: {location.radius}m | Lat: {location.latitude.toFixed(4)}, Lng: {location.longitude.toFixed(4)}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-4 border-t">
              <Label>Add New Location</Label>
              <div className="space-y-2 p-3 border rounded-md bg-gray-50 dark:bg-gray-800/50">
                <Label htmlFor="mapboxToken">Mapbox Public Token</Label>
                <Input
                  id="mapboxToken"
                  placeholder="Enter your Mapbox public token"
                  value={mapboxToken}
                  onChange={(e) => setMapboxToken(e.target.value)}
                  type="password"
                />
                 <p className="text-xs text-gray-500 dark:text-gray-400">
                    Get your token from <a href="https://account.mapbox.com/access-tokens" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">mapbox.com</a>. Your token is stored in your browser's local storage.
                </p>
              </div>

              {mapboxToken ? (
                <GeofenceMap 
                  mapboxToken={mapboxToken}
                  locations={geofenceLocations}
                  newLocationCoords={newLocationCoords}
                  newLocationRadius={parseInt(newLocation.radius) || 50}
                  onMapClick={handleMapClick}
                />
              ) : (
                <div className="h-64 w-full rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <p className="text-gray-500">Please provide a Mapbox token to see the map.</p>
                </div>
              )}

              <Input
                placeholder="Location name"
                name="name"
                value={newLocation.name}
                onChange={handleLocationInputChange}
              />
              <Input
                placeholder="Address"
                name="address"
                value={newLocation.address}
                onChange={handleLocationInputChange}
              />
              <div className="grid grid-cols-3 gap-2">
                <Input
                  placeholder="Latitude"
                  name="latitude"
                  value={newLocation.latitude}
                  onChange={handleLocationInputChange}
                />
                <Input
                  placeholder="Longitude"
                  name="longitude"
                  value={newLocation.longitude}
                  onChange={handleLocationInputChange}
                />
                <Input
                  placeholder="Radius (m)"
                  name="radius"
                  type="number"
                  value={newLocation.radius}
                  onChange={handleLocationInputChange}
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
