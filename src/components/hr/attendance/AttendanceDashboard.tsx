import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AttendanceStats } from "./AttendanceStats";
import { AttendanceCharts } from "./AttendanceCharts";
import { RecentActivityCard } from "./RecentActivityCard";
import { CurrentStatusOverview } from "./CurrentStatusOverview";
import { AttendanceClockIn } from "./AttendanceClockIn";
import { AttendanceHistory } from "./AttendanceHistory";
import { AttendanceCalendar } from "./AttendanceCalendar";
import { Company } from "@/types/company";
import { supabase } from "@/integrations/supabase/client";
import { Clock, TrendingUp, Calendar, BarChart3 } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface AttendanceDashboardProps {
  user: User;
  currentCompany: Company | null;
}

export const AttendanceDashboard = ({ user, currentCompany }: AttendanceDashboardProps) => {
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [attendanceStats, setAttendanceStats] = useState({
    present: 0,
    absent: 0,
    late: 0,
    onBreak: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("clock");

  const fetchAttendanceData = async () => {
    if (!currentCompany) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStart = today.toISOString();
      const todayEnd = new Date(today);
      todayEnd.setHours(23, 59, 59, 999);
      const todayEndISO = todayEnd.toISOString();
      
      // Fetch attendance records for today - includes both user_id and employee_id
      const { data: attendanceRecords, error: attendanceError } = await supabase
        .from('attendance_records')
        .select('*')
        .eq('company_id', currentCompany.id)
        .gte('clock_in_time', todayStart)
        .lte('clock_in_time', todayEndISO);

      if (attendanceError) {
        console.error('Error fetching attendance records:', attendanceError);
      }

      console.log('Fetched attendance records:', attendanceRecords);
      
      // Count unique employees who are present (clocked in today and haven't clocked out)
      const presentEmployeeIds = new Set<string>();
      attendanceRecords?.forEach(ar => {
        if (!ar.clock_out_time) {
          // Add both user_id and employee_id to the set
          if (ar.user_id) presentEmployeeIds.add(`user_${ar.user_id}`);
          if (ar.employee_id) presentEmployeeIds.add(`emp_${ar.employee_id}`);
        }
      });
      
      const present = presentEmployeeIds.size;
      console.log('Present employees (unique):', present);
      
      // Get total number of eligible employees for today
      const { data: allEmployees } = await supabase
        .from('employees')
        .select('id')
        .eq('company_id', currentCompany.id)
        .in('employment_status', ['no_user_account', 'probation', 'active', 'permanent']);

      const totalEmployees = allEmployees?.length || 0;
      console.log('Total eligible employees:', totalEmployees);
      const absent = Math.max(0, totalEmployees - present);
      console.log('Absent employees:', absent);
      
      // Calculate late (assuming standard work hours start at 9 AM)
      const late = attendanceRecords?.filter(ar => {
        if (ar.clock_out_time) return false;
        const clockInTime = new Date(ar.clock_in_time);
        return clockInTime.getHours() > 9 || (clockInTime.getHours() === 9 && clockInTime.getMinutes() > 0);
      }).length || 0;
      
      // Count those on break (have break_start_time but no break_end_time)
      const onBreak = attendanceRecords?.filter(ar => ar.break_start_time && !ar.break_end_time && !ar.clock_out_time).length || 0;

      setAttendanceStats({
        present,
        absent,
        late,
        onBreak
      });

      setRecentActivity([]);
      setLocations([]);

    } catch (error) {
      console.error('Error fetching attendance dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceData();

    // Listen for attendance updates
    const handleAttendanceUpdate = () => {
      fetchAttendanceData();
    };

    window.addEventListener('attendance-updated', handleAttendanceUpdate);
    return () => {
      window.removeEventListener('attendance-updated', handleAttendanceUpdate);
    };
  }, [currentCompany]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AttendanceClockIn user={user} currentCompany={currentCompany} />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="clock" className="flex items-center space-x-2">
            <Clock className="w-4 h-4" />
            <span className="hidden sm:inline">Today</span>
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center space-x-2">
            <BarChart3 className="w-4 h-4" />
            <span className="hidden sm:inline">Analytics</span>
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center space-x-2">
            <Calendar className="w-4 h-4" />
            <span className="hidden sm:inline">History</span>
          </TabsTrigger>
          <TabsTrigger value="performance" className="flex items-center space-x-2">
            <TrendingUp className="w-4 h-4" />
            <span className="hidden sm:inline">Performance</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="clock" className="space-y-6 mt-6">
          <AttendanceStats stats={attendanceStats} />
          <CurrentStatusOverview attendanceStats={attendanceStats} />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <AttendanceCharts 
                attendanceStats={attendanceStats}
                locations={locations}
                selectedLocation={selectedLocation}
                onLocationSelect={setSelectedLocation}
              />
            </div>
            <div>
              <RecentActivityCard recentActivity={recentActivity} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          {currentCompany && (
            <AttendanceHistory userId={user.id} companyId={currentCompany.id} />
          )}
        </TabsContent>

        <TabsContent value="performance" className="mt-6">
          {currentCompany && (
            <AttendanceHistory userId={user.id} companyId={currentCompany.id} />
          )}
        </TabsContent>
      </Tabs>

      {/* Monthly Calendar at the bottom */}
      {currentCompany && (
        <AttendanceCalendar companyId={currentCompany.id} />
      )}
    </div>
  );
};