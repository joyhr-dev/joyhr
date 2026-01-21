
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Company } from '@/types/company';
import { AttendanceRecord } from '@/types/attendance';
import { isValidUserIdForDB } from '@/utils/uuid';

interface User {
  id: string;
}

interface Location {
  lat: number;
  lng: number;
}

export const useAttendanceActions = (
  user: User | null,
  currentCompany: Company | null,
  location: Location | null,
  locationName: string,
  handleBiometricAuth: () => Promise<boolean>,
  currentRecord?: AttendanceRecord | null
) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClockIn = async (activity: string, forUserId?: string, forEmployeeId?: string, reason?: string, customTime?: string) => {
    // For admin clock-in, use provided IDs; otherwise use current user
    const userIdToClockIn = forUserId || user?.id;
    
    // Admin can clock in with either user_id or employee_id
    if (!currentCompany || (!userIdToClockIn && !forEmployeeId)) return;

    // Skip database operation if user ID is not a valid UUID and no employee ID provided (e.g., dev mode user IDs)
    if (userIdToClockIn && !isValidUserIdForDB(userIdToClockIn) && !forEmployeeId) {
      toast({ 
        title: 'Clock In Not Available', 
        description: 'Attendance tracking requires a valid user account. Please use a production account.', 
        variant: 'destructive' 
      });
      return;
    }
    
    setIsSubmitting(true);
    const authSuccess = await handleBiometricAuth();
    if (!authSuccess && !forUserId && !forEmployeeId) {
      setIsSubmitting(false);
      return;
    }

    // Use custom time if provided (for admin clock-in), otherwise use current time
    const clockInTime = customTime || new Date().toISOString();

    const insertData: any = {
      company_id: currentCompany.id,
      clock_in_time: clockInTime,
      activity_type: activity,
    };

    // Set user_id if available, otherwise use employee_id
    if (userIdToClockIn && isValidUserIdForDB(userIdToClockIn)) {
      insertData.user_id = userIdToClockIn;
    } else if (forEmployeeId) {
      insertData.employee_id = forEmployeeId;
    } else {
      toast({ 
        title: 'Clock In Failed', 
        description: 'Unable to identify employee for clock-in.', 
        variant: 'destructive' 
      });
      setIsSubmitting(false);
      return null;
    }

    // Add location data only if available (not for admin clock-in of others)
    if (!forUserId && !forEmployeeId && location) {
      insertData.location_lat = location.lat;
      insertData.location_lng = location.lng;
      insertData.location_address = locationName || "Location detected";
    } else if (forUserId || forEmployeeId) {
      insertData.location_address = "Admin Clock-In";
    }

    // Add notes for admin actions
    if (forUserId || forEmployeeId) {
      insertData.notes = reason ? `Clocked in by admin: ${reason}` : "Clocked in by admin";
    }

    console.log('Inserting attendance record:', insertData);
    
    const { data, error } = await supabase
      .from('attendance_records')
      .insert(insertData)
      .select()
      .single();
    
    if (error) {
      console.error('Clock in error:', error);
      console.error('Error details:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      });
      toast({ 
        title: 'Clock In Failed', 
        description: error.message || 'Failed to save attendance record. Please check console for details.', 
        variant: 'destructive' 
      });
      setIsSubmitting(false);
      return null;
    }
    
    console.log('Successfully inserted attendance record:', data);
    
    if (!forUserId && !forEmployeeId) {
      toast({ title: 'Clock In Successful', description: `Clock-in recorded.` });
    }
    // Return the new record so parent can refresh
    setIsSubmitting(false);
    return data;
  };

  const handleClockOut = async (forUserId?: string, forEmployeeId?: string, reason?: string) => {
    const userIdToClockOut = forUserId || user?.id;
    
    // Admin can clock out with either user_id or employee_id
    if (!currentCompany || (!userIdToClockOut && !forEmployeeId)) return;

    // Skip database operation if user ID is not a valid UUID and no employee ID provided (e.g., dev mode user IDs)
    if (userIdToClockOut && !isValidUserIdForDB(userIdToClockOut) && !forEmployeeId) {
      toast({ 
        title: 'Clock Out Not Available', 
        description: 'Attendance tracking requires a valid user account. Please use a production account.', 
        variant: 'destructive' 
      });
      return;
    }
    
    setIsSubmitting(true);
    let recordToClockOut: AttendanceRecord | null = null;

    if (forUserId || forEmployeeId) {
      // Admin action: fetch the employee's current attendance
      let query = supabase
        .from('attendance_records')
        .select('*')
        .eq('company_id', currentCompany.id)
        .is('clock_out_time', null);

      if (forUserId && isValidUserIdForDB(forUserId)) {
        query = query.eq('user_id', forUserId);
      } else if (forEmployeeId) {
        query = query.eq('employee_id', forEmployeeId);
      }

      const { data, error } = await query
        .order('clock_in_time', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        toast({ title: 'Error', description: "Failed to fetch employee's attendance status.", variant: 'destructive' });
        setIsSubmitting(false);
        return;
      }
      recordToClockOut = data;
    } else {
      // Regular user action: use the currentRecord from state
      recordToClockOut = currentRecord || null;
    }

    if (!recordToClockOut) {
      const message = (forUserId || forEmployeeId) ? 'Employee is not clocked in.' : 'Not clocked in.';
      toast({ title: 'Action Failed', description: message, variant: 'destructive' });
      setIsSubmitting(false);
      return;
    }
    
    const authSuccess = await handleBiometricAuth();
    if (!authSuccess && !forUserId && !forEmployeeId) {
      setIsSubmitting(false);
      return;
    }

    const updateNotes = (forUserId || forEmployeeId) 
      ? (reason ? `Clocked out by admin: ${reason}` : "Clocked out by admin")
      : recordToClockOut?.notes;
    
    const { error } = await supabase
      .from('attendance_records')
      .update({ clock_out_time: new Date().toISOString(), notes: updateNotes })
      .eq('id', recordToClockOut.id);
    
    if (error) {
      toast({ title: 'Clock Out Failed', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Clock Out Successful', description: `You have clocked out.` });
    }
    setIsSubmitting(false);
  };

  const handleBreakToggle = async (forUserId?: string, forEmployeeId?: string, reason?: string) => {
    const userIdToToggle = forUserId || user?.id;
    
    // Admin can toggle break with either user_id or employee_id
    if (!currentCompany || (!userIdToToggle && !forEmployeeId)) return;

    // Skip database operation if user ID is not a valid UUID and no employee ID provided (e.g., dev mode user IDs)
    if (userIdToToggle && !isValidUserIdForDB(userIdToToggle) && !forEmployeeId) {
      toast({ 
        title: 'Break Action Not Available', 
        description: 'Attendance tracking requires a valid user account. Please use a production account.', 
        variant: 'destructive' 
      });
      return;
    }

    setIsSubmitting(true);
    let recordToUpdate: AttendanceRecord | null = null;

    if (forUserId || forEmployeeId) {
      // Admin action: fetch the employee's current attendance
      let query = supabase
        .from('attendance_records')
        .select('*')
        .eq('company_id', currentCompany.id)
        .is('clock_out_time', null);

      if (forUserId && isValidUserIdForDB(forUserId)) {
        query = query.eq('user_id', forUserId);
      } else if (forEmployeeId) {
        query = query.eq('employee_id', forEmployeeId);
      }

      const { data, error } = await query
        .order('clock_in_time', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        toast({ title: 'Error', description: "Failed to fetch employee's attendance status.", variant: 'destructive' });
        setIsSubmitting(false);
        return;
      }
      recordToUpdate = data;
    } else {
      // Regular user action: use the currentRecord from state
      recordToUpdate = currentRecord || null;
    }
    
    if (!recordToUpdate) {
      const message = (forUserId || forEmployeeId) ? 'Employee is not clocked in.' : 'Not clocked in.';
      toast({ title: 'Action Failed', description: message, variant: 'destructive' });
      setIsSubmitting(false);
      return;
    }

    const isOnBreak = !!(recordToUpdate.break_start_time && !recordToUpdate.break_end_time);

    const updateData: any = isOnBreak 
      ? { break_end_time: new Date().toISOString() }
      : { break_start_time: new Date().toISOString() };

    // Add reason note for admin actions
    if (forUserId || forEmployeeId) {
      updateData.notes = reason 
        ? `${recordToUpdate.notes || ''} | Break ${isOnBreak ? 'ended' : 'started'} by admin: ${reason}`.trim()
        : `${recordToUpdate.notes || ''} | Break ${isOnBreak ? 'ended' : 'started'} by admin`.trim();
    }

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
    }
    setIsSubmitting(false);

    return data;
  };

  return {
    isSubmitting,
    handleClockIn,
    handleClockOut,
    handleBreakToggle,
  };
};
