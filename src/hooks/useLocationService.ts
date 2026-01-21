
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

export const useLocationService = (geofencingEnabled?: boolean, geofenceLocations: GeofenceLocation[] = [], currentCompany?: any) => {
    const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [locationName, setLocationName] = useState("Detecting location...");
    const [isLocationAllowed, setIsLocationAllowed] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);

    useEffect(() => {
        if (!navigator.geolocation) {
            setLocationError("Geolocation is not supported by your browser");
            setLocationName("Location unavailable");
            return;
        }

        // Request location with high accuracy
        const options: PositionOptions = {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0,
        };

        let watchId: number | null = null;

        // Request location immediately when component mounts
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const newLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                setLocation(newLocation);
                setLocationError(null);
                // This is a placeholder, a real implementation would use a reverse geocoding service
                setLocationName("Location detected");
                
                // Update location periodically when geofencing is enabled
                if (geofencingEnabled) {
                    watchId = navigator.geolocation.watchPosition(
                        (pos) => {
                            setLocation({
                                lat: pos.coords.latitude,
                                lng: pos.coords.longitude
                            });
                        },
                        (err) => {
                            console.error("Error watching location:", err);
                        },
                        options
                    );
                }
            },
            (error) => {
                console.error("Error getting location:", error);
                let errorMessage = "Location unavailable";
                
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = "Location permission denied. Please enable location access in your browser settings.";
                        setLocationError("Permission denied");
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = "Location information is unavailable.";
                        setLocationError("Position unavailable");
                        break;
                    case error.TIMEOUT:
                        errorMessage = "Location request timed out.";
                        setLocationError("Request timeout");
                        break;
                    default:
                        errorMessage = "An unknown error occurred.";
                        setLocationError("Unknown error");
                        break;
                }
                
                setLocationName(errorMessage);
                setLocation(null);
            },
            options
        );

        return () => {
            if (watchId !== null) {
                navigator.geolocation.clearWatch(watchId);
            }
        };
    }, [geofencingEnabled]);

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


    return { location, locationName, isLocationAllowed, locationError };
};
