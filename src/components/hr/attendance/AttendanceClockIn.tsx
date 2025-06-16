
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Company } from "@/types/company";
import { useAttendanceState } from "@/hooks/useAttendanceState";
import { useActivityChange } from "@/hooks/useActivityChange";
import { useWorkDuration } from "@/hooks/useWorkDuration";
import { useAdminEmployees } from "@/hooks/useAdminEmployees";
import { Skeleton } from "@/components/ui/skeleton";
import { ActivityChangeDialog } from "./ActivityChangeDialog";
import { AttendanceStatusCard } from "./AttendanceStatusCard";
import { AttendanceActionsCard } from "./AttendanceActionsCard";
import { ActivitySelectionCard } from "./ActivitySelectionCard";
import { AdminActionModal } from "./AdminActionModal";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface AttendanceClockInProps {
  user: User;
  currentCompany: Company;
}

export const AttendanceClockIn = ({ user, currentCompany }: AttendanceClockInProps) => {
  const { toast } = useToast();

  const {
    isLoading,
    isSubmitting,
    currentRecord,
    locationName,
    isLocationAllowed,
    handleClockIn,
    handleClockOut,
    handleBreakToggle,
    attendanceSettings,
  } = useAttendanceState(user, currentCompany);

  const { isChangingActivity, changeActivity } = useActivityChange(user, currentCompany);
  const { currentTime, workDuration } = useWorkDuration(currentRecord);

  // Get configured activities from settings or use defaults
  const defaultActivities = [
    "General Work",
    "Meeting",
    "Project Development", 
    "Client Call",
    "Administrative Tasks",
    "Training"
  ];
  
  const activities = attendanceSettings?.workActivities?.length > 0 
    ? attendanceSettings.workActivities 
    : defaultActivities;

  const [workActivity, setWorkActivity] = useState(activities[0] || "General Work");
  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin';
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminAction, setAdminAction] = useState<'clock-in' | 'clock-out' | 'break' | null>(null);
  
  const { employees } = useAdminEmployees(isAdmin, currentCompany, user);
  
  // Activity change dialog state
  const [activityChangeOpen, setActivityChangeOpen] = useState(false);
  
  const isCheckedIn = !!currentRecord;
  const isOnBreak = !!(currentRecord?.break_start_time && !currentRecord.break_end_time);

  // Update workActivity when activities change
  useEffect(() => {
    if (activities.length > 0 && !activities.includes(workActivity)) {
      setWorkActivity(activities[0]);
    }
  }, [activities, workActivity]);

  const onClockIn = () => {
    handleClockIn(workActivity);
  };

  const onBreakToggle = () => {
    if (!attendanceSettings?.breakTimeTracking) {
      toast({
        title: "Feature Disabled",
        description: "Break time tracking is not enabled in your company's settings.",
        variant: "default"
      });
      return;
    }
    handleBreakToggle();
  };

  const handleActivityChange = (activity: string) => {
    setWorkActivity(activity);
    toast({
      title: "Activity Selected",
      description: `Your next clock-in will be for: ${activity}`
    });
  };

  const handleActivityChangeSubmit = async (newActivity: string, notes?: string) => {
    if (!currentRecord) return false;
    
    const success = await changeActivity(currentRecord, newActivity, notes);
    if (success) {
      // Refetch current attendance to get updated record
      window.location.reload(); // Simple refresh to update the state
    }
    return success;
  };

  const openAdminModal = (action: 'clock-in' | 'clock-out' | 'break') => {
    setAdminAction(action);
    setAdminModalOpen(true);
  };

  const handleAdminAction = async (selectedEmployeeId: string) => {
    if (!selectedEmployeeId || !adminAction) {
      toast({ title: "Error", description: "Please select an employee.", variant: "destructive" });
      return;
    }

    if (adminAction === 'clock-in') {
      await handleClockIn(workActivity, selectedEmployeeId);
    } else if (adminAction === 'clock-out') {
      await handleClockOut(selectedEmployeeId);
    } else if (adminAction === 'break') {
      await handleBreakToggle(selectedEmployeeId);
    }

    setAdminModalOpen(false);
    setAdminAction(null);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AttendanceStatusCard
        currentTime={currentTime}
        isCheckedIn={isCheckedIn}
        isOnBreak={isOnBreak}
        currentRecord={currentRecord}
        locationName={locationName}
        isLocationAllowed={isLocationAllowed}
        geofencingEnabled={attendanceSettings?.geofencingEnabled}
        workDuration={workDuration}
        onActivityChange={() => setActivityChangeOpen(true)}
      />

      <AttendanceActionsCard
        isCheckedIn={isCheckedIn}
        isOnBreak={isOnBreak}
        isSubmitting={isSubmitting}
        isAdmin={isAdmin}
        biometricEnabled={attendanceSettings?.biometricEnabled}
        breakTimeTracking={attendanceSettings?.breakTimeTracking}
        geofencingEnabled={attendanceSettings?.geofencingEnabled}
        isLocationAllowed={isLocationAllowed}
        onClockIn={onClockIn}
        onClockOut={() => handleClockOut()}
        onBreakToggle={onBreakToggle}
        onAdminClockIn={() => openAdminModal('clock-in')}
        onAdminClockOut={() => openAdminModal('clock-out')}
        onAdminBreakToggle={() => openAdminModal('break')}
      />

      {!isCheckedIn && (
        <ActivitySelectionCard
          activities={activities}
          workActivity={workActivity}
          onActivityChange={handleActivityChange}
        />
      )}
      
      {/* Activity Change Dialog */}
      <ActivityChangeDialog
        open={activityChangeOpen}
        onOpenChange={setActivityChangeOpen}
        currentRecord={currentRecord}
        activities={activities}
        isChanging={isChangingActivity}
        onActivityChange={handleActivityChangeSubmit}
      />
      
      {/* Admin Action Modal */}
      <AdminActionModal
        open={adminModalOpen}
        onOpenChange={setAdminModalOpen}
        action={adminAction}
        workActivity={workActivity}
        employees={employees}
        isSubmitting={isSubmitting}
        onConfirm={handleAdminAction}
      />
    </div>
  );
};
