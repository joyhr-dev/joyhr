
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Company } from '@/types/company';
import { AttendanceRecord } from '@/types/attendance';
import { isValidUserIdForDB } from '@/utils/uuid';

interface User {
  id: string;
}

export const useCurrentUserAttendance = (user: User | null, currentCompany: Company | null) => {
    const { toast } = useToast();
    const [currentRecord, setCurrentRecord] = useState<AttendanceRecord | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchCurrentAttendance = useCallback(async () => {
        if (!user || !currentCompany) {
            setIsLoading(false);
            return;
        }

        // Skip database query if user ID is not a valid UUID (e.g., dev mode user IDs)
        if (!isValidUserIdForDB(user.id)) {
            console.log('Skipping attendance fetch for non-UUID user ID:', user.id);
            setCurrentRecord(null);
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
            console.error("Fetch attendance error:", error);
            console.error("Error details:", { 
                message: error.message, 
                details: error.details, 
                hint: error.hint,
                code: error.code 
            });
            // Only show toast for non-404 errors (404 means no active attendance, which is normal)
            if (error.code !== 'PGRST116') {
                toast({ title: 'Error', description: `Failed to fetch attendance status: ${error.message}`, variant: 'destructive' });
            }
        }
        setCurrentRecord(data);
        setIsLoading(false);
    }, [user?.id, currentCompany?.id]);

    useEffect(() => {
        fetchCurrentAttendance();
    }, [fetchCurrentAttendance]);

    return { currentRecord, isLoading, fetchCurrentAttendance, setCurrentRecord };
};
