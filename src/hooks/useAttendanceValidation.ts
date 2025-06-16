
import { useToast } from '@/hooks/use-toast';

interface AttendanceSettings {
  geofencingEnabled?: boolean;
  breakTimeTracking?: boolean;
}

export const useAttendanceValidation = (
  attendanceSettings: AttendanceSettings | undefined,
  isLocationAllowed: boolean
) => {
  const { toast } = useToast();

  const validateClockIn = (forUserId?: string): boolean => {
    if (attendanceSettings?.geofencingEnabled && !isLocationAllowed && !forUserId) {
      toast({ 
        title: "Location Not Allowed", 
        description: "You are not within an authorized geofence for clock-in.", 
        variant: "destructive" 
      });
      return false;
    }
    return true;
  };

  const validateBreakAction = (): boolean => {
    if (!attendanceSettings?.breakTimeTracking) {
      toast({
        title: "Feature Disabled",
        description: "Break time tracking is not enabled in your company's settings.",
        variant: "default"
      });
      return false;
    }
    return true;
  };

  return {
    validateClockIn,
    validateBreakAction,
  };
};
