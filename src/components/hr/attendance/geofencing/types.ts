
export interface GeofenceLocation {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radius: number;
  isActive: boolean;
}

export interface AttendanceSettings {
  geofencingEnabled: boolean;
}
