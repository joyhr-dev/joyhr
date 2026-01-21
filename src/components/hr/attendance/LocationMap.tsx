import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, AlertCircle, ExternalLink, Shield } from 'lucide-react';

interface GeofenceLocation {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radius: number;
  isActive: boolean;
}

interface LocationMapProps {
  location: { lat: number; lng: number } | null;
  locationName?: string;
  geofenceLocations?: GeofenceLocation[];
  geofencingEnabled?: boolean;
}

export const LocationMap = ({ location, locationName, geofenceLocations = [], geofencingEnabled }: LocationMapProps) => {
  const [mapError, setMapError] = useState(false);

  const activeGeofences = useMemo(() => {
    return geofenceLocations.filter(gf => gf.isActive);
  }, [geofenceLocations]);

  const openInNativeMap = () => {
    if (!location) return;
    
    // Try to open in device's native map app
    // geo: protocol works on mobile devices
    const geoUrl = `geo:${location.lat},${location.lng}`;
    
    // Fallback to web-based OpenStreetMap
    const osmUrl = `https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lng}&zoom=15`;
    
    // Try geo protocol first (mobile), fallback to OSM
    window.open(geoUrl, '_blank') || window.open(osmUrl, '_blank');
  };

  const getOSMIframeUrl = (lat: number, lng: number) => {
    // Use OpenStreetMap's embedded map service
    // Calculate bounding box to include geofences if they exist
    let minLat = lat - 0.01;
    let maxLat = lat + 0.01;
    let minLng = lng - 0.01;
    let maxLng = lng + 0.01;

    if (activeGeofences.length > 0) {
      activeGeofences.forEach(gf => {
        // Expand bbox to include geofence (accounting for radius)
        const latOffset = (gf.radius / 111000); // approximate degrees per meter for latitude
        const lngOffset = (gf.radius / (111000 * Math.cos(gf.latitude * Math.PI / 180)));
        
        minLat = Math.min(minLat, gf.latitude - latOffset);
        maxLat = Math.max(maxLat, gf.latitude + latOffset);
        minLng = Math.min(minLng, gf.longitude - lngOffset);
        maxLng = Math.max(maxLng, gf.longitude + lngOffset);
      });
    }

    return `https://www.openstreetmap.org/export/embed.html?bbox=${minLng},${minLat},${maxLng},${maxLat}&layer=mapnik&marker=${lat},${lng}`;
  };

  if (!location) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            <span>Your Location</span>
          </CardTitle>
          <CardDescription>Location not available</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Waiting for location...
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              <span>Your Location</span>
            </CardTitle>
            <CardDescription>
              {locationName || `Lat: ${location.lat.toFixed(6)}, Lng: ${location.lng.toFixed(6)}`}
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={openInNativeMap}
            className="flex items-center space-x-2"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open in Maps</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {geofencingEnabled && activeGeofences.length > 0 && (
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-center space-x-2 mb-2">
              <Shield className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                Active Geofence Locations:
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeGeofences.map((gf) => (
                <Badge key={gf.id} variant="outline" className="bg-white dark:bg-gray-800">
                  {gf.name} ({gf.radius}m radius)
                </Badge>
              ))}
            </div>
          </div>
        )}
        <div className="h-64 w-full rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 relative">
          {mapError ? (
            <div className="h-full w-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
              <div className="text-center">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Map could not be loaded
                </p>
                <Button variant="outline" size="sm" onClick={openInNativeMap}>
                  Open in Maps App
                </Button>
              </div>
            </div>
          ) : (
            <iframe
              width="100%"
              height="100%"
              frameBorder="0"
              scrolling="no"
              marginHeight={0}
              marginWidth={0}
              src={getOSMIframeUrl(location.lat, location.lng)}
              onError={() => setMapError(true)}
              title="Your current location on OpenStreetMap"
              className="border-0"
            />
          )}
        </div>
        {geofencingEnabled && activeGeofences.length > 0 && (
          <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
            <p>
              <span className="font-semibold">Note:</span> Geofence areas are shown in the map. 
              Clock-in is only allowed when you are within an active geofence boundary.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

