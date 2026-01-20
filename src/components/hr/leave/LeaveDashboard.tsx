
import { LeaveStatsCards } from "./LeaveStatsCards";
import { LeaveBalanceCard } from "./LeaveBalanceCard";
import { RecentRequestsCard } from "./RecentRequestsCard";
import { LeaveQuickActions } from "./LeaveQuickActions";
import { LeaveCalendarInline } from "./LeaveCalendarInline";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveDashboardProps {
  user: User;
}

export const LeaveDashboard = ({ user }: LeaveDashboardProps) => {
  const [leaveStats, setLeaveStats] = useState({
    totalRequests: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0,
    upcomingLeaves: 0
  });
  const [recentRequests, setRecentRequests] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaveData = async () => {
      try {
        setLoading(true);
        
        // Fetch leave requests
        const { data: leaveRequests, error: leaveError } = await supabase
          .from('leave_requests')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(10);

        if (leaveError) {
          console.error('Error fetching leave requests:', leaveError);
        }

        // Calculate stats
        const totalRequests = leaveRequests?.length || 0;
        const pendingRequests = leaveRequests?.filter(lr => lr.status === 'pending').length || 0;
        const approvedRequests = leaveRequests?.filter(lr => lr.status === 'approved').length || 0;
        const rejectedRequests = leaveRequests?.filter(lr => lr.status === 'rejected').length || 0;
        
        // Calculate upcoming leaves (approved leaves with future dates)
        const today = new Date();
        const upcomingLeaves = leaveRequests?.filter(lr => 
          lr.status === 'approved' && new Date(lr.start_date) > today
        ).length || 0;

        setLeaveStats({
          totalRequests,
          pendingRequests,
          approvedRequests,
          rejectedRequests,
          upcomingLeaves
        });

        setRecentRequests(leaveRequests || []);

        // For now, leave types will be empty until we implement leave type management
        setLeaveTypes([]);

      } catch (error) {
        console.error('Error fetching leave dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaveData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <LeaveStatsCards stats={leaveStats} />

      {/* Leave Balance Overview and Recent Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LeaveBalanceCard leaveTypes={leaveTypes} />
        <RecentRequestsCard requests={recentRequests} />
      </div>

      {/* Quick Actions */}
      <LeaveQuickActions />

      {/* Leave Calendar - Inline Display */}
      <LeaveCalendarInline />
    </div>
  );
};
