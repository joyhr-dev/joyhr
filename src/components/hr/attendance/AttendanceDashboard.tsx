
import { useState } from "react";
import { AttendanceStats } from "./AttendanceStats";
import { AttendanceCharts } from "./AttendanceCharts";
import { RecentActivityCard } from "./RecentActivityCard";
import { CurrentStatusOverview } from "./CurrentStatusOverview";
import { AttendanceClockIn } from "./AttendanceClockIn";
import { Company } from "@/types/company";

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
  currentCompany: Company;
}

export const AttendanceDashboard = ({ user, currentCompany }: AttendanceDashboardProps) => {
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);

  // Mock data for demonstration
  const attendanceStats = {
    present: 45,
    absent: 3,
    late: 7,
    onBreak: 12
  };

  const recentActivity = [
    { id: 1, employee: "John Doe", action: "Clock In", time: "09:00 AM", location: "Main Office" },
    { id: 2, employee: "Jane Smith", action: "Break Start", time: "10:30 AM", location: "Main Office" },
    { id: 3, employee: "Mike Chen", action: "Clock In", time: "09:15 AM", location: "Branch Office" },
    { id: 4, employee: "Sarah Wilson", action: "Clock Out", time: "05:30 PM", location: "Main Office" },
  ];

  const locations = [
    { id: 1, name: "Main Office", address: "123 Business St", employees: 32, status: "active" },
    { id: 2, name: "Branch Office", address: "456 Commerce Ave", employees: 15, status: "active" },
    { id: 3, name: "Remote Work", address: "Various Locations", employees: 8, status: "active" },
  ];

  return (
    <div className="space-y-6">
      <AttendanceClockIn user={user} currentCompany={currentCompany} />
      {/* Attendance Stats */}
      <AttendanceStats stats={attendanceStats} />

      {/* Charts and Recent Activity */}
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

      {/* Current Status Overview */}
      <CurrentStatusOverview attendanceStats={attendanceStats} />
    </div>
  );
};
