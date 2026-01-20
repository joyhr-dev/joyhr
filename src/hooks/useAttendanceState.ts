import { Company } from '@/types/company';
import { useCurrentUserAttendance } from './useCurrentUserAttendance';
import { useLocationService } from './useLocationService';
import { useBiometricAuth } from './useBiometricAuth';
import { useAttendanceActions } from './useAttendanceActions';
import { useAttendanceValidation } from './useAttendanceValidation';

interface User {
  id: string;
}

export const useAttendanceState = (user: User | null, currentCompany: Company | null) => {
  const attendanceSettings = currentCompany?.settings?.attendance_settings;
  const geofenceLocations = currentCompany?.settings?.geofence_locations || [];

  const { currentRecord, isLoading, fetchCurrentAttendance, setCurrentRecord } = useCurrentUserAttendance(user, currentCompany);
  const { location, locationName, isLocationAllowed } = useLocationService(attendanceSettings?.geofencingEnabled, geofenceLocations, currentCompany);
  const { handleBiometricAuth } = useBiometricAuth(attendanceSettings?.biometricEnabled);
  const { validateClockIn, validateBreakAction } = useAttendanceValidation(attendanceSettings, isLocationAllowed);

  const {
    isSubmitting,
    handleClockIn: baseHandleClockIn,
    handleClockOut: baseHandleClockOut,
    handleBreakToggle: baseHandleBreakToggle,
  } = useAttendanceActions(user, currentCompany, location, locationName, handleBiometricAuth, currentRecord);

  const handleClockIn = async (activity: string, forUserId?: string) => {
    if (!validateClockIn(forUserId)) return;
    
    await baseHandleClockIn(activity, forUserId);
    if (!forUserId) {
      await fetchCurrentAttendance();
    }
  };

  const handleClockOut = async (forUserId?: string) => {
    await baseHandleClockOut(forUserId);
    if (!forUserId) {
      setCurrentRecord(null);
    }
  };

  const handleBreakToggle = async (forUserId?: string) => {
    if (!forUserId && !validateBreakAction()) return;
    
    const updatedRecord = await baseHandleBreakToggle(forUserId);
    if (!forUserId && updatedRecord) {
      setCurrentRecord(updatedRecord);
    }
  };
    
  return {
    isLoading,
    isSubmitting,
    currentRecord,
    location,
    locationName,
    isLocationAllowed,
    attendanceSettings,
    handleClockIn,
    handleClockOut,
    handleBreakToggle,
  };
};
