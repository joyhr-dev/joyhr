
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { AttendanceRecord } from '@/types/attendance';

interface User {
  id: string;
}

interface Company {
  id: string;
}

export const useActivityChange = (user: User | null, currentCompany: Company | null) => {
  const { toast } = useToast();
  const [isChangingActivity, setIsChangingActivity] = useState(false);

  const changeActivity = async (
    currentRecord: AttendanceRecord,
    newActivity: string,
    notes?: string
  ) => {
    if (!user || !currentCompany || !currentRecord) return false;

    setIsChangingActivity(true);

    try {
      // Update the attendance record with the new activity
      const { error: updateError } = await supabase
        .from('attendance_records')
        .update({ activity_type: newActivity })
        .eq('id', currentRecord.id);

      if (updateError) {
        toast({
          title: 'Activity Change Failed',
          description: updateError.message,
          variant: 'destructive',
        });
        return false;
      }

      // Log the activity change
      const { error: logError } = await supabase
        .from('attendance_activity_changes')
        .insert({
          attendance_record_id: currentRecord.id,
          user_id: currentRecord.user_id,
          company_id: currentCompany.id,
          old_activity: currentRecord.activity_type,
          new_activity: newActivity,
          changed_by: user.id,
          notes: notes || null,
        });

      if (logError) {
        console.error('Failed to log activity change:', logError);
        // Don't fail the operation if logging fails
      }

      toast({
        title: 'Activity Changed',
        description: `Activity changed from "${currentRecord.activity_type}" to "${newActivity}"`,
      });

      return true;
    } catch (error) {
      console.error('Error changing activity:', error);
      toast({
        title: 'Activity Change Failed',
        description: 'An unexpected error occurred',
        variant: 'destructive',
      });
      return false;
    } finally {
      setIsChangingActivity(false);
    }
  };

  return {
    isChangingActivity,
    changeActivity,
  };
};
