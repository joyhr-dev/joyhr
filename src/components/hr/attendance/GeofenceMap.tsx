
import { useCallback, useMemo } from 'react';
import { GoogleMap, useJsApiLoader, Marker, Circle } from '@react-google-maps/api';
import { GeofenceLocation } from './geofencing/types';
import { HRLoadingSpinner } from '@/components/hr/HRLoadingSpinner';
import { AlertCircle } from 'lucide-react';

interface GeofenceMapProps {
  googleMapsApiKey: string;
  locations: GeofenceLocation[];
  newLocationCoords: { latitude: number; longitude: number } | null;
  newLocationRadius: number;
  onMapClick: (coords: { latitude: number; longitude: number }) => void;
}

const mapContainerStyle = {
  width: '100%',
  height: '100%',
  borderRadius: '0.5rem',
};

const defaultCenter = {
  lat: 3.1390, // Kuala Lumpur
  lng: 101.6869,
};

const circleOptions = {
  strokeColor: '#007cbf',
  strokeOpacity: 0.8,
  strokeWeight: 2,
  fillColor: '#007cbf',
  fillOpacity: 0.35,
  clickable: false,
  draggable: false,
  editable: false,
  visible: true,
  zIndex: 1
};

const newLocationCircleOptions = {
    ...circleOptions,
    fillColor: '#fbb03b',
    strokeColor: '#fbb03b',
};

export const GeofenceMap = ({
  googleMapsApiKey,
  locations,
  newLocationCoords,
  newLocationRadius,
  onMapClick
}: GeofenceMapProps) => {

  const { isLoaded, loadError } = useJsApiLoader({
    id: `google-map-script-${googleMapsApiKey}`,
    googleMapsApiKey: googleMapsApiKey,
  });

  const mapCenter = useMemo(() => {
    if (newLocationCoords) {
      return { lat: newLocationCoords.latitude, lng: newLocationCoords.longitude };
    }
    return defaultCenter;
  }, [newLocationCoords]);
  
  const mapZoom = newLocationCoords ? 15 : 10;

  const handleMapClick = useCallback((e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      onMapClick({ latitude: e.latLng.lat(), longitude: e.latLng.lng() });
    }
  }, [onMapClick]);

  if (loadError) {
    return (
      <div className="h-64 w-full rounded-lg bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/50 flex flex-col items-center justify-center text-center p-4">
        <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
        <p className="text-gray-800 dark:text-red-200 font-semibold">Map Loading Error</p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Could not load Google Maps. The API key might be invalid or missing. 
          An administrator should verify the key in the Admin Dashboard.
          Also ensure "Maps JavaScript API" & "Geocoding API" are enabled on your Google Cloud project.
        </p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="h-64 w-full rounded-lg flex items-center justify-center bg-gray-100 dark:bg-gray-800">
        <HRLoadingSpinner />
      </div>
    );
  }

  return (
    <div className="h-64 w-full rounded-lg">
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={mapCenter}
        zoom={mapZoom}
        onClick={handleMapClick}
        options={{
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: false,
        }}
      >
        <>
          {locations.map(loc => loc.isActive && (
            <Circle
              key={loc.id}
              center={{ lat: loc.latitude, lng: loc.longitude }}
              radius={loc.radius}
              options={circleOptions}
            />
          ))}

          {newLocationCoords && (
            <>
              <Marker position={{ lat: newLocationCoords.latitude, lng: newLocationCoords.longitude }} />
              <Circle
                center={{ lat: newLocationCoords.latitude, lng: newLocationCoords.longitude }}
                radius={newLocationRadius}
                options={newLocationCircleOptions}
              />
            </>
          )}
        </>
      </GoogleMap>
    </div>
  );
};
