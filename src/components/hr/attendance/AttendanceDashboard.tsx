import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AttendanceStats } from "./AttendanceStats";
import { AttendanceCharts } from "./AttendanceCharts";
import { RecentActivityCard } from "./RecentActivityCard";
import { CurrentStatusOverview } from "./CurrentStatusOverview";
import { AttendanceClockIn } from "./AttendanceClockIn";
import { AttendanceHistory } from "./AttendanceHistory";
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

  useEffect(() => {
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
        
        const { data: attendanceRecords, error: attendanceError } = await supabase
          .from('attendance_records')
          .select('*')
          .eq('company_id', currentCompany.id)
          .gte('clock_in_time', todayStart)
          .lte('clock_in_time', todayEndISO);

        if (attendanceError) {
          console.error('Error fetching attendance records:', attendanceError);
        }

        const present = attendanceRecords?.filter(ar => ar.status === 'present').length || 0;
        const absent = attendanceRecords?.filter(ar => ar.status === 'absent').length || 0;
        const late = attendanceRecords?.filter(ar => ar.status === 'late').length || 0;
        const onBreak = attendanceRecords?.filter(ar => ar.status === 'break').length || 0;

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

    fetchAttendanceData();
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
    </div>
  );
};