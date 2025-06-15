
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GeofenceMap } from "@/components/hr/attendance/GeofenceMap";
import { AlertCircle, Loader2, MapPin, Plus } from "lucide-react";
import { GeofenceLocation } from "./types";
import { useToast } from "@/hooks/use-toast";

interface AddGeofenceFormProps {
  googleMapsApiKey: string;
  locations: GeofenceLocation[];
  onLocationAdd: (location: GeofenceLocation) => void;
}

export const AddGeofenceForm = ({ googleMapsApiKey, locations, onLocationAdd }: AddGeofenceFormProps) => {
  const { toast } = useToast();
  const [newLocation, setNewLocation] = useState({
    name: "",
    address: "",
    latitude: "",
    longitude: "",
    radius: "50"
  });
  const [newLocationCoords, setNewLocationCoords] = useState<{latitude: number, longitude: number} | null>(null);
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);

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
      const lat = name === 'latitude' ? value : newLocation.latitude;
      const lng = name === 'longitude' ? value : newLocation.longitude;
      const parsedLat = parseFloat(lat);
      const parsedLng = parseFloat(lng);
      if(!isNaN(parsedLat) && !isNaN(parsedLng)){
          setNewLocationCoords({latitude: parsedLat, longitude: parsedLng});
      }
    }
  };

  const handleAddressSearch = async () => {
    if (!newLocation.address || !googleMapsApiKey) return;

    setIsSearchingAddress(true);
    try {
        const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(newLocation.address)}&key=${googleMapsApiKey}&components=country:MY`);
        const data = await response.json();

        if (data.results && data.results.length > 0) {
            const { lat, lng } = data.results[0].geometry.location;
            setNewLocation(prev => ({
                ...prev,
                latitude: lat.toFixed(6),
                longitude: lng.toFixed(6),
                address: data.results[0].formatted_address,
            }));
            setNewLocationCoords({ latitude: lat, longitude: lng });
            toast({
                title: "Address Found",
                description: `Map updated to show ${data.results[0].formatted_address}.`
            });
        } else {
            toast({
                title: "Address Not Found",
                description: "Could not find coordinates for the entered address in Malaysia.",
                variant: "destructive"
            });
        }
    } catch (error) {
        toast({
            title: "Geocoding Error",
            description: (error as Error).message,
            variant: "destructive"
        });
    } finally {
        setIsSearchingAddress(false);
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
      radius: parseInt(newLocation.radius) || 50,
      isActive: true
    };

    onLocationAdd(location);
    setNewLocation({
      name: "",
      address: "",
      latitude: "",
      longitude: "",
      radius: "50"
    });
    setNewLocationCoords(null);
  };
  
  return (
    <div className="space-y-3 pt-4 border-t">
      <Label>Add New Location</Label>
      
      {googleMapsApiKey ? (
        <GeofenceMap 
          googleMapsApiKey={googleMapsApiKey}
          locations={locations}
          newLocationCoords={newLocationCoords}
          newLocationRadius={parseInt(newLocation.radius) || 50}
          onMapClick={handleMapClick}
        />
      ) : (
         <div className="h-64 w-full rounded-lg bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800/50 flex flex-col items-center justify-center text-center p-4">
            <AlertCircle className="w-8 h-8 text-yellow-500 mb-2" />
            <p className="text-gray-800 dark:text-yellow-200 font-semibold">Google Maps API Key Required</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              An administrator needs to set the Google Maps API key in the Admin Dashboard to enable the map.
            </p>
        </div>
      )}
      <fieldset disabled={!googleMapsApiKey} className="space-y-3 disabled:opacity-50">
        <Input
          placeholder="Location name"
          name="name"
          value={newLocation.name}
          onChange={handleLocationInputChange}
        />
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Address"
            name="address"
            value={newLocation.address}
            onChange={handleLocationInputChange}
          />
          <Button type="button" onClick={handleAddressSearch} size="icon" variant="outline" disabled={!googleMapsApiKey || !newLocation.address || isSearchingAddress}>
            {isSearchingAddress ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
            <span className="sr-only">Search Address</span>
          </Button>
        </div>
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
      </fieldset>
    </div>
  );
};
