
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AttendanceDashboard } from "./attendance/AttendanceDashboard";
import { AttendanceSchedule } from "./attendance/AttendanceSchedule";
import { AttendanceSetup } from "./attendance/AttendanceSetup";
import { AttendanceApproval } from "./attendance/AttendanceApproval";
import { AttendanceReports } from "./attendance/AttendanceReports";
import { AttendanceClockIn } from "./attendance/AttendanceClockIn";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  BarChart3, 
  Calendar, 
  Settings, 
  CheckCircle,
  FileText,
  Clock
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface AttendanceManagementProps {
  user: User;
}

export const AttendanceManagement = ({ user }: AttendanceManagementProps) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-800 dark:to-emerald-800 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">{t('nav.attendance')}</h2>
        <p className="text-green-100">Track, manage and analyze attendance data</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-6 w-full">
          <TabsTrigger 
            value="dashboard" 
            className="flex items-center space-x-2"
          >
            <BarChart3 className="w-4 h-4" />
            <span>{t('nav.dashboard')}</span>
          </TabsTrigger>
          <TabsTrigger 
            value="clock-in" 
            className="flex items-center space-x-2"
          >
            <Clock className="w-4 h-4" />
            <span>Clock In/Out</span>
          </TabsTrigger>
          <TabsTrigger 
            value="schedule" 
            className="flex items-center space-x-2"
          >
            <Calendar className="w-4 h-4" />
            <span>Schedule</span>
          </TabsTrigger>
          <TabsTrigger 
            value="approval" 
            className="flex items-center space-x-2"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Approvals</span>
          </TabsTrigger>
          <TabsTrigger 
            value="setup" 
            className="flex items-center space-x-2"
          >
            <Settings className="w-4 h-4" />
            <span>Setup</span>
          </TabsTrigger>
          <TabsTrigger 
            value="reports" 
            className="flex items-center space-x-2"
          >
            <FileText className="w-4 h-4" />
            <span>Reports</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <AttendanceDashboard user={user} />
        </TabsContent>

        <TabsContent value="clock-in">
          <AttendanceClockIn user={user} />
        </TabsContent>

        <TabsContent value="schedule">
          <AttendanceSchedule user={user} />
        </TabsContent>

        <TabsContent value="approval">
          <AttendanceApproval user={user} />
        </TabsContent>

        <TabsContent value="setup">
          <AttendanceSetup user={user} />
        </TabsContent>

        <TabsContent value="reports">
          <AttendanceReports user={user} />
        </TabsContent>
      </Tabs>
    </div>
  );
};
