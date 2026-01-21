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

  const handleClockIn = async (activity: string, forUserId?: string, forEmployeeId?: string, reason?: string, customTime?: string) => {
    if (!forUserId && !forEmployeeId && !validateClockIn(forUserId)) return;
    
    await baseHandleClockIn(activity, forUserId, forEmployeeId, reason, customTime);
    if (!forUserId && !forEmployeeId) {
      await fetchCurrentAttendance();
    }
  };

  const handleClockOut = async (forUserId?: string, forEmployeeId?: string, reason?: string) => {
    await baseHandleClockOut(forUserId, forEmployeeId, reason);
    if (!forUserId && !forEmployeeId) {
      setCurrentRecord(null);
    }
  };

  const handleBreakToggle = async (forUserId?: string, forEmployeeId?: string, reason?: string) => {
    if (!forUserId && !forEmployeeId && !validateBreakAction()) return;
    
    const updatedRecord = await baseHandleBreakToggle(forUserId, forEmployeeId, reason);
    if (!forUserId && !forEmployeeId && updatedRecord) {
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
