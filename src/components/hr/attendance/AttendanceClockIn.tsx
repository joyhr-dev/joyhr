import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AttendanceActionsCard } from './AttendanceActionsCard';
import { AttendanceStatusCard } from './AttendanceStatusCard';
import { LocationMap } from './LocationMap';
import { AdminClockInModal } from './AdminClockInModal';
import { useAttendanceState } from '@/hooks/useAttendanceState';
import { Company } from '@/types/company';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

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
  const { toast } = useToast();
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

  const geofenceLocations = currentCompany?.settings?.geofence_locations || [];

  const [selectedActivity, setSelectedActivity] = useState('work');
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminAction, setAdminAction] = useState<'clockIn' | 'clockOut' | 'break'>('clockIn');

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

  // Admin functions
  const openAdminModal = (action: 'clockIn' | 'clockOut' | 'break') => {
    setAdminAction(action);
    setAdminModalOpen(true);
  };

  const onAdminClockIn = () => {
    openAdminModal('clockIn');
  };

  const onAdminClockOut = () => {
    openAdminModal('clockOut');
  };

  const onAdminBreakToggle = () => {
    openAdminModal('break');
  };

  const handleAdminConfirm = async (userId: string | null, employeeRecordId: string, reason: string, customTime?: string) => {
    try {
      let result = null;
      
      if (adminAction === 'clockIn') {
        result = await handleClockIn(selectedActivity, userId || undefined, employeeRecordId, reason, customTime);
        if (result) {
          toast({
            title: 'Success',
            description: 'Employee clocked in successfully.',
          });
          // Trigger a page refresh by dispatching a custom event
          window.dispatchEvent(new CustomEvent('attendance-updated'));
        } else {
          // Error already shown by handleClockIn
          return;
        }
      } else if (adminAction === 'clockOut') {
        await handleClockOut(userId || undefined, employeeRecordId, reason);
        toast({
          title: 'Success',
          description: 'Employee clocked out successfully.',
        });
        // Trigger a page refresh by dispatching a custom event
        window.dispatchEvent(new CustomEvent('attendance-updated'));
      } else if (adminAction === 'break') {
        result = await handleBreakToggle(userId || undefined, employeeRecordId, reason);
        if (result) {
          toast({
            title: 'Success',
            description: 'Employee break status updated successfully.',
          });
          // Trigger a page refresh by dispatching a custom event
          window.dispatchEvent(new CustomEvent('attendance-updated'));
        }
      }
    } catch (error: any) {
      console.error('Admin action error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to perform action.',
        variant: 'destructive',
      });
      throw error;
    }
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
        location={location}
        locationName={locationName}
        geofenceLocations={geofenceLocations}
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

      {attendanceSettings?.geofencingEnabled && (
        <Card className={!isLocationAllowed ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20" : "border-blue-500 bg-blue-50 dark:bg-blue-900/20"}>
          <CardContent className="pt-6">
            {!isLocationAllowed ? (
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                ⚠️ Location access required for geofencing. Please allow location access in your browser settings if prompted.
              </p>
            ) : (
              <p className="text-sm text-blue-800 dark:text-blue-200">
                ✅ Location access granted. Geofencing is active.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {isAdmin && currentCompany && (
        <AdminClockInModal
          isOpen={adminModalOpen}
          onClose={() => setAdminModalOpen(false)}
          onConfirm={handleAdminConfirm}
          companyId={currentCompany.id}
          action={adminAction}
        />
      )}
    </div>
  );
};



