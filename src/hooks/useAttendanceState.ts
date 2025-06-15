
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Company } from '@/types/company';
import { AttendanceRecord } from '@/types/attendance';
import { useCurrentUserAttendance } from './useCurrentUserAttendance';
import { useLocationService } from './useLocationService';
import { useBiometricAuth } from './useBiometricAuth';

interface User {
  id: string;
}

export const useAttendanceState = (user: User | null, currentCompany: Company | null) => {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const attendanceSettings = currentCompany?.settings?.attendance_settings;
    const geofenceLocations = currentCompany?.settings?.geofence_locations || [];

    const { currentRecord, isLoading, fetchCurrentAttendance, setCurrentRecord } = useCurrentUserAttendance(user, currentCompany);
    const { location, locationName, isLocationAllowed } = useLocationService(attendanceSettings?.geofencingEnabled, geofenceLocations);
    const { handleBiometricAuth } = useBiometricAuth(attendanceSettings?.biometricEnabled);

    const handleClockIn = async (activity: string, forUserId?: string) => {
        const userIdToClockIn = forUserId || user?.id;
        if (!userIdToClockIn || !currentCompany) return;

        if (attendanceSettings?.geofencingEnabled && !isLocationAllowed && !forUserId) {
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
        let recordToClockOut: AttendanceRecord | null = forUserId ? null : currentRecord;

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
        let recordToUpdate: AttendanceRecord | null = forUserId ? null : currentRecord;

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
        isLocationAllowed,
        attendanceSettings,
        handleClockIn,
        handleClockOut,
        handleBreakToggle,
    };
};
