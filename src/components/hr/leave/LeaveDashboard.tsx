
import { LeaveStatsCards } from "./LeaveStatsCards";
import { LeaveBalanceCard } from "./LeaveBalanceCard";
import { RecentRequestsCard } from "./RecentRequestsCard";
import { LeaveQuickActions } from "./LeaveQuickActions";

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

// Mock data for leave dashboard
const leaveStats = {
  totalRequests: 24,
  pendingRequests: 3,
  approvedRequests: 18,
  rejectedRequests: 3,
  upcomingLeaves: 5
};

const recentRequests = [
  {
    id: "1",
    employee: "John Smith",
    type: "Annual Leave",
    dates: "Mar 15-19, 2024",
    days: 5,
    status: "pending",
    reason: "Family vacation"
  },
  {
    id: "2",
    employee: "Sarah Johnson",
    type: "Sick Leave",
    dates: "Mar 12, 2024",
    days: 1,
    status: "approved",
    reason: "Medical appointment"
  },
  {
    id: "3",
    employee: "Mike Wilson",
    type: "Personal Leave",
    dates: "Mar 20-21, 2024",
    days: 2,
    status: "pending",
    reason: "Personal matters"
  }
];

const leaveTypes = [
  { name: "Annual Leave", used: 12, total: 21, color: "#3b82f6" },
  { name: "Sick Leave", used: 3, total: 14, color: "#ef4444" },
  { name: "Personal Leave", used: 2, total: 7, color: "#f59e0b" },
  { name: "Maternity/Paternity", used: 0, total: 90, color: "#8b5cf6" }
];

export const LeaveDashboard = ({ user }: LeaveDashboardProps) => {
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
    </div>
  );
};
