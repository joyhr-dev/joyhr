
import { useState, useEffect } from 'react';

const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // metres
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // in metres
}

interface GeofenceLocation {
    isActive: boolean;
    latitude: number;
    longitude: number;
    radius: number;
}

export const useLocationService = (geofencingEnabled?: boolean, geofenceLocations: GeofenceLocation[] = []) => {
    const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [locationName, setLocationName] = useState("Detecting location...");
    const [isLocationAllowed, setIsLocationAllowed] = useState(false);

    useEffect(() => {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const newLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
              };
              setLocation(newLocation);
              // This is a placeholder, a real implementation would use a reverse geocoding service
              setLocationName("User's Current Location");
            },
            (error) => {
              console.error("Error getting location:", error);
              setLocationName("Location unavailable");
            }
          );
        }
    }, []);

    useEffect(() => {
        if (!geofencingEnabled) {
            setIsLocationAllowed(true);
            return;
        }
        if (!location) {
            setIsLocationAllowed(false);
            return;
        }
        if (geofenceLocations.length === 0) {
            setIsLocationAllowed(true); // No fences defined, allow all
            return;
        }

        const allowed = geofenceLocations.some((loc) => {
            if (!loc.isActive || !loc.latitude || !loc.longitude) return false;
            const distance = getDistance(location.lat, location.lng, loc.latitude, loc.longitude);
            return distance <= loc.radius;
        });
        setIsLocationAllowed(allowed);
    }, [location, geofencingEnabled, geofenceLocations]);


    return { location, locationName, isLocationAllowed };
};
