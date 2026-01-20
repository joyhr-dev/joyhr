import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AttendanceActionsCard } from './AttendanceActionsCard';
import { AttendanceStatusCard } from './AttendanceStatusCard';
import { useAttendanceState } from '@/hooks/useAttendanceState';
import { Company } from '@/types/company';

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
  currentCompany: Company | null;
}

export const AttendanceClockIn = ({ user, currentCompany }: AttendanceClockInProps) => {
  const {
    isLoading,
    isSubmitting,
    currentRecord,
    location,
    locationName,
    isLocationAllowed,
    attendanceSettings,
    handleClockIn,
    handleClockOut,
    handleBreakToggle,
  } = useAttendanceState(
    { id: user.id },
    currentCompany
  );

  const [selectedActivity, setSelectedActivity] = useState('work');

  const isCheckedIn = !!currentRecord && !currentRecord.clock_out_time;
  const isOnBreak = !!currentRecord?.break_start_time && !currentRecord?.break_end_time;
  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';

  const onClockIn = async () => {
    await handleClockIn(selectedActivity);
  };

  const onClockOut = async () => {
    await handleClockOut();
  };

  const onBreakToggle = async () => {
    await handleBreakToggle();
  };

  // Admin functions (for future implementation)
  const onAdminClockIn = async () => {
    // TODO: Implement admin clock-in for other employees
    console.log('Admin clock-in not yet implemented');
  };

  const onAdminClockOut = async () => {
    // TODO: Implement admin clock-out for other employees
    console.log('Admin clock-out not yet implemented');
  };

  const onAdminBreakToggle = async () => {
    // TODO: Implement admin break toggle for other employees
    console.log('Admin break toggle not yet implemented');
  };

  if (!currentCompany) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Clock In/Out</CardTitle>
          <CardDescription>Record your attendance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-gray-600">Please select a company to clock in/out.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Clock In/Out</CardTitle>
          <CardDescription>Loading attendance status...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-gray-600">Loading...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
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
        onClockOut={onClockOut}
        onBreakToggle={onBreakToggle}
        onAdminClockIn={onAdminClockIn}
        onAdminClockOut={onAdminClockOut}
        onAdminBreakToggle={onAdminBreakToggle}
      />

      {currentRecord && (
        <AttendanceStatusCard
          currentRecord={currentRecord}
          location={location}
          locationName={locationName}
          selectedActivity={selectedActivity}
          onActivityChange={setSelectedActivity}
        />
      )}

      {attendanceSettings?.geofencingEnabled && !isLocationAllowed && (
        <Card className="border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20">
          <CardContent className="pt-6">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              ⚠️ You are not within an allowed geofence location. Clock-in may be restricted.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};



