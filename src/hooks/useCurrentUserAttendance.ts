
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Company } from '@/types/company';
import { AttendanceRecord } from '@/types/attendance';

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

    return { currentRecord, isLoading, fetchCurrentAttendance, setCurrentRecord };
};
