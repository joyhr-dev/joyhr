import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Company } from '@/types/company';

// Using inline types to avoid complex dependencies
interface User {
  id: string;
}

interface AttendanceRecord {
    id: string;
    user_id: string;
    company_id: string;
    clock_in_time: string;
    clock_out_time: string | null;
    break_start_time: string | null;
    break_end_time: string | null;
    activity_type: string;
    status: string;
    notes: string | null;
    location_lat: number | null;
    location_lng: number | null;
    location_address: string | null;
}

export const useAttendanceState = (user: User | null, currentCompany: Company | null) => {
    const { toast } = useToast();
    const [currentRecord, setCurrentRecord] = useState<AttendanceRecord | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [locationName, setLocationName] = useState("Detecting location...");

    const attendanceSettings = currentCompany?.settings?.attendance_settings;
    const geofenceLocations = currentCompany?.settings?.geofence_locations || [];

    const fetchCurrentAttendance = useCallback(async () => {
        if (!user || !currentCompany) {
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        const { data, error } = await supabase
            .from('attendance_records')
            .select('*')
            .eq('user_id', user.id)
            .eq('company_id', currentCompany.id)
            .is('clock_out_time', null)
            .order('clock_in_time', { ascending: false })
            .limit(1)
            .maybeSingle();

        if (error) {
            toast({ title: 'Error', description: "Failed to fetch attendance status.", variant: 'destructive' });
            console.error("Fetch attendance error:", error);
        }
        setCurrentRecord(data);
        setIsLoading(false);
    }, [user, currentCompany, toast]);

    useEffect(() => {
        fetchCurrentAttendance();
    }, [fetchCurrentAttendance]);
    
    useEffect(() => {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              setLocation({
                lat: position.coords.latitude,
                lng: position.coords.longitude
              });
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

    const handleBiometricAuth = async () => {
        if (!attendanceSettings?.biometricEnabled) {
            return true;
        }
        toast({ title: "Authenticating", description: "Please provide biometric authentication..." });
        // This is a mock of the WebAuthn API
        return new Promise((resolve) => {
          setTimeout(() => {
            const success = Math.random() > 0.1; // 90% success rate
            if (!success) {
                toast({ title: "Authentication Failed", description: "Biometric authentication failed. Please try again.", variant: "destructive"});
            }
            resolve(success);
          }, 1500);
        });
      };
    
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

    const isLocationAllowed = () => {
        if (!attendanceSettings?.geofencingEnabled) return true;
        if (!location) return false;
        if (geofenceLocations.length === 0) return true; // No fences defined, allow all

        return geofenceLocations.some((loc: any) => {
            if (!loc.isActive || !loc.latitude || !loc.longitude) return false;
            const distance = getDistance(location.lat, location.lng, loc.latitude, loc.longitude);
            return distance <= loc.radius;
        });
    };

    const handleClockIn = async (activity: string, forUserId?: string) => {
        const userIdToClockIn = forUserId || user?.id;
        if (!userIdToClockIn || !currentCompany) return;

        if (attendanceSettings?.geofencingEnabled && !isLocationAllowed() && !forUserId) {
            toast({ title: "Location Not Allowed", description: "You are not within an authorized geofence for clock-in.", variant: "destructive" });
            return;
        }

        const authSuccess = await handleBiometricAuth();
        if (!authSuccess && !forUserId) return;

        setIsSubmitting(true);
        const { error } = await supabase.from('attendance_records').insert({
            user_id: userIdToClockIn,
            company_id: currentCompany.id,
            clock_in_time: new Date().toISOString(),
            activity_type: activity,
            location_lat: forUserId ? null : location?.lat,
            location_lng: forUserId ? null : location?.lng,
            location_address: forUserId ? "Admin Clock-In" : locationName,
            notes: forUserId ? "Clocked in by admin" : null,
        });
        
        if (error) {
            toast({ title: 'Clock In Failed', description: error.message, variant: 'destructive' });
        } else {
            toast({ title: 'Clock In Successful', description: `Clock-in recorded.` });
            if (!forUserId) {
                await fetchCurrentAttendance();
            }
        }
        setIsSubmitting(false);
    };

    const handleClockOut = async (forUserId?: string) => {
        const userIdToClockOut = forUserId || user?.id;
        if (!userIdToClockOut || !currentCompany) return;
        
        setIsSubmitting(true);
        let recordToClockOut = forUserId ? null : currentRecord;

        if (forUserId) {
            const { data, error } = await supabase
                .from('attendance_records')
                .select('id')
                .eq('user_id', forUserId)
                .eq('company_id', currentCompany.id)
                .is('clock_out_time', null)
                .order('clock_in_time', { ascending: false })
                .limit(1)
                .maybeSingle();

            if (error) {
                toast({ title: 'Error', description: "Failed to fetch user's attendance status.", variant: 'destructive' });
                setIsSubmitting(false);
                return;
            }
            recordToClockOut = data;
        }

        if (!recordToClockOut) {
            toast({ title: 'Action Failed', description: 'User is not clocked in.', variant: 'destructive' });
            setIsSubmitting(false);
            return;
        }
        
        const authSuccess = await handleBiometricAuth();
        if (!authSuccess && !forUserId) return;
        
        const { error } = await supabase
            .from('attendance_records')
            .update({ clock_out_time: new Date().toISOString(), notes: forUserId ? "Clocked out by admin" : currentRecord?.notes })
            .eq('id', recordToClockOut.id);
        
        if (error) {
            toast({ title: 'Clock Out Failed', description: error.message, variant: 'destructive' });
        } else {
            toast({ title: 'Clock Out Successful', description: `You have clocked out.` });
            if (!forUserId) {
                setCurrentRecord(null);
            }
        }
        setIsSubmitting(false);
    };

    const handleBreakToggle = async (forUserId?: string) => {
        const userIdToToggle = forUserId || user?.id;
        if (!userIdToToggle || !currentCompany) return;

        setIsSubmitting(true);
        let recordToUpdate = forUserId ? null : currentRecord;

        if (forUserId) {
             const { data, error } = await supabase
                .from('attendance_records')
                .select('*')
                .eq('user_id', forUserId)
                .eq('company_id', currentCompany.id)
                .is('clock_out_time', null)
                .order('clock_in_time', { ascending: false })
                .limit(1)
                .maybeSingle();

            if (error) {
                toast({ title: 'Error', description: "Failed to fetch user's attendance status.", variant: 'destructive' });
                setIsSubmitting(false);
                return;
            }
            recordToUpdate = data;
        }
        
        if (!recordToUpdate) {
            toast({ title: 'Action Failed', description: 'User is not clocked in.', variant: 'destructive' });
            setIsSubmitting(false);
            return;
        }

        const isOnBreak = !!(recordToUpdate.break_start_time && !recordToUpdate.break_end_time);

        const updateData = isOnBreak 
            ? { break_end_time: new Date().toISOString() }
            : { break_start_time: new Date().toISOString() };

        const { data, error } = await supabase
            .from('attendance_records')
            .update(updateData)
            .eq('id', recordToUpdate.id)
            .select()
            .single();

        if (error) {
            toast({ title: 'Break Action Failed', description: error.message, variant: 'destructive' });
        } else {
            toast({
                title: isOnBreak ? "Break Ended" : "Break Started",
                description: `Break ${isOnBreak ? 'ended' : 'started'}`
            });
            if (!forUserId) {
                setCurrentRecord(data);
            }
        }
        setIsSubmitting(false);
    }
    
    return {
        isLoading,
        isSubmitting,
        currentRecord,
        locationName,
        isLocationAllowed: isLocationAllowed(),
        attendanceSettings,
        handleClockIn,
        handleClockOut,
        handleBreakToggle,
    };
};
