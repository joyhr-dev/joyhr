
export interface AttendanceRecord {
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

export interface AttendanceActivityChange {
    id: string;
    attendance_record_id: string;
    user_id: string;
    company_id: string;
    old_activity: string;
    new_activity: string;
    changed_at: string;
    changed_by: string;
    notes: string | null;
}
