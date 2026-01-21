
import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Fingerprint,
  Clock, 
  Coffee,
  LogOut,
  Loader2,
  MapPin,
  AlertCircle,
  ExternalLink,
  Shield,
  CheckCircle2
} from "lucide-react";

interface GeofenceLocation {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radius: number;
  isActive: boolean;
}

interface AttendanceActionsCardProps {
  isCheckedIn: boolean;
  isOnBreak: boolean;
  isSubmitting: boolean;
  isAdmin: boolean;
  biometricEnabled?: boolean;
  breakTimeTracking?: boolean;
  geofencingEnabled?: boolean;
  isLocationAllowed: boolean;
  location?: { lat: number; lng: number } | null;
  locationName?: string;
  geofenceLocations?: GeofenceLocation[];
  onClockIn: () => void;
  onClockOut: () => void;
  onBreakToggle: () => void;
  onAdminClockIn: () => void;
  onAdminClockOut: () => void;
  onAdminBreakToggle: () => void;
}

export const AttendanceActionsCard = ({
  isCheckedIn,
  isOnBreak,
  isSubmitting,
  isAdmin,
  biometricEnabled,
  breakTimeTracking,
  geofencingEnabled,
  isLocationAllowed,
  location,
  locationName,
  geofenceLocations = [],
  onClockIn,
  onClockOut,
  onBreakToggle,
  onAdminClockIn,
  onAdminClockOut,
  onAdminBreakToggle,
}: AttendanceActionsCardProps) => {
  const [time, setTime] = useState(new Date());
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getTimezone = () => {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  };

  const activeGeofences = useMemo(() => {
    return geofenceLocations.filter(gf => gf.isActive);
  }, [geofenceLocations]);

  const openInNativeMap = () => {
    if (!location) return;
    const geoUrl = `geo:${location.lat},${location.lng}`;
    const osmUrl = `https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lng}&zoom=15`;
    window.open(geoUrl, '_blank') || window.open(osmUrl, '_blank');
  };

  const getOSMIframeUrl = (lat: number, lng: number) => {
    let minLat = lat - 0.01;
    let maxLat = lat + 0.01;
    let minLng = lng - 0.01;
    let maxLng = lng + 0.01;

    if (activeGeofences.length > 0) {
      activeGeofences.forEach(gf => {
        const latOffset = (gf.radius / 111000);
        const lngOffset = (gf.radius / (111000 * Math.cos(gf.latitude * Math.PI / 180)));
        minLat = Math.min(minLat, gf.latitude - latOffset);
        maxLat = Math.max(maxLat, gf.latitude + latOffset);
        minLng = Math.min(minLng, gf.longitude - lngOffset);
        maxLng = Math.max(maxLng, gf.longitude + lngOffset);
      });
    }

    return `https://www.openstreetmap.org/export/embed.html?bbox=${minLng},${minLat},${maxLng},${maxLat}&layer=mapnik&marker=${lat},${lng}`;
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Fingerprint className="w-5 h-5 text-green-600 dark:text-green-400" />
          <span>Attendance Actions</span>
        </CardTitle>
        <CardDescription>
          {biometricEnabled ? "Biometric authentication may be required" : "Clock in, clock out, or take a break"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left Column: Clock and Clock In Button */}
          <div className="flex flex-col gap-4 h-[340px]">
            {/* Clock Display - Takes 50% */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 border rounded-lg bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
              <div className="text-4xl font-bold text-gray-900 dark:text-white font-mono">
                {formatTime(time)}
              </div>
              <div className="text-lg font-medium text-gray-600 dark:text-gray-400 mt-3">
                {formatDate(time)}
              </div>
              <div className="text-base text-gray-500 dark:text-gray-500 mt-2">
                {getTimezone()}
              </div>
            </div>

            {/* Clock In Button or Break/Clock Out Buttons - Takes 50% */}
            <div className="flex-1 flex flex-col">
              {!isCheckedIn ? (
                isAdmin ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        disabled={isSubmitting || (geofencingEnabled && !isLocationAllowed)}
                        className="w-full h-full bg-green-600 hover:bg-green-700"
                        size="lg"
                      >
                        {isSubmitting ? (
                          <Loader2 className="w-8 h-8 animate-spin" />
                        ) : (
                          <div className="flex flex-col items-center justify-center">
                            <Clock className="w-10 h-10 mb-2" />
                            <div className="text-lg font-semibold">Clock In</div>
                          </div>
                        )}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={onClockIn}>For Myself</DropdownMenuItem>
                      <DropdownMenuItem onClick={onAdminClockIn}>For an Employee...</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button 
                    onClick={onClockIn}
                    disabled={isSubmitting || (geofencingEnabled && !isLocationAllowed)}
                    className="w-full h-full bg-green-600 hover:bg-green-700"
                    size="lg"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-8 h-8 animate-spin" />
                    ) : (
                      <div className="flex flex-col items-center justify-center">
                        <Clock className="w-10 h-10 mb-2" />
                        <div className="text-lg font-semibold">Clock In</div>
                      </div>
                    )}
                  </Button>
                )
              ) : (
                <div className="flex flex-col space-y-2 h-full">
                  {isAdmin ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant={isOnBreak ? "default" : "outline"}
                          className="flex-1 w-full"
                          disabled={isSubmitting || !breakTimeTracking}
                        >
                          <Coffee className="w-4 h-4 mr-2" />
                          {isOnBreak ? "End Break" : "Start Break"}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={onBreakToggle}>For Myself</DropdownMenuItem>
                        <DropdownMenuItem onClick={onAdminBreakToggle}>For an Employee...</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <Button 
                      onClick={onBreakToggle}
                      variant={isOnBreak ? "default" : "outline"}
                      className="flex-1 w-full"
                      disabled={isSubmitting || !breakTimeTracking}
                    >
                      {isSubmitting && !isOnBreak ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Coffee className="w-4 h-4 mr-2" />
                      )}
                      {isOnBreak ? "End Break" : "Start Break"}
                    </Button>
                  )}
                  
                  {isAdmin ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="destructive"
                          className="flex-1 w-full"
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <LogOut className="w-4 h-4 mr-2" />
                          )}
                          Clock Out
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={onClockOut}>For Myself</DropdownMenuItem>
                        <DropdownMenuItem onClick={onAdminClockOut}>For an Employee...</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <Button 
                      onClick={onClockOut}
                      variant="destructive"
                      className="flex-1 w-full"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <LogOut className="w-4 h-4 mr-2" />
                      )}
                      Clock Out
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Location Map */}
          <div className="flex flex-col space-y-2 h-[340px]">
            {location ? (
              <>
                {geofencingEnabled && activeGeofences.length > 0 && (
                  <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center space-x-2 mb-1">
                      <Shield className="w-3 h-3 text-blue-600" />
                      <span className="text-xs font-semibold text-blue-900 dark:text-blue-100">
                        Active Geofences:
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {activeGeofences.map((gf) => (
                        <Badge key={gf.id} variant="outline" className="text-xs bg-white dark:bg-gray-800">
                          {gf.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex-1 w-full rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 relative">
                  {mapError ? (
                    <div className="h-full w-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                      <div className="text-center">
                        <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <Button variant="outline" size="sm" onClick={openInNativeMap} className="text-xs">
                          Open in Maps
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
                      title="Your current location"
                      className="border-0"
                    />
                  )}
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span className="flex items-center space-x-1">
                    <MapPin className="w-3 h-3" />
                    <span className="truncate">{locationName || `Lat: ${location.lat.toFixed(4)}, Lng: ${location.lng.toFixed(4)}`}</span>
                  </span>
                  <Button variant="ghost" size="sm" onClick={openInNativeMap} className="h-6 text-xs px-2">
                    <ExternalLink className="w-3 h-3 mr-1" />
                    Maps
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex-1 w-full rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center border border-gray-200 dark:border-gray-700">
                <div className="text-center">
                  <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Waiting for location...
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
