
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Clock, 
  MapPin, 
  Fingerprint, 
  CheckCircle,
  AlertCircle,
  Activity,
  Coffee,
  LogOut,
  Loader2,
  RefreshCw
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Company } from "@/types/company";
import { useAttendanceState } from "@/hooks/useAttendanceState";
import { useActivityChange } from "@/hooks/useActivityChange";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { ActivityChangeDialog } from "./ActivityChangeDialog";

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

interface Employee {
  id: string;
  name: string;
}

export const AttendanceClockIn = ({ user, currentCompany }: AttendanceClockInProps) => {
  const [currentTime, setCurrentTime] = useState(new Date());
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

  // Activity change dialog state
  const [activityChangeOpen, setActivityChangeOpen] = useState(false);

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
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  
  const isCheckedIn = !!currentRecord;
  const isOnBreak = !!(currentRecord?.break_start_time && !currentRecord.break_end_time);

  // Update workActivity when activities change
  useEffect(() => {
    if (activities.length > 0 && !activities.includes(workActivity)) {
      setWorkActivity(activities[0]);
    }
  }, [activities, workActivity]);

  useEffect(() => {
    if (isAdmin && currentCompany) {
      const fetchEmployees = async () => {
        const { data: companyUsersData, error: companyUsersError } = await supabase
          .from('company_users')
          .select('user_id')
          .eq('company_id', currentCompany.id);

        if (companyUsersError) {
          toast({ title: "Error", description: "Could not fetch company users.", variant: "destructive" });
          return;
        }
        
        const userIds = companyUsersData.map(cu => cu.user_id).filter(id => id !== user.id); // Exclude self

        if (userIds.length === 0) return;

        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('id, first_name, last_name, email')
          .in('id', userIds);
        
        if (profilesError) {
          toast({ title: "Error", description: "Could not fetch employee profiles.", variant: "destructive" });
        } else if (profilesData) {
          const employeeList = profilesData.map(p => ({
              id: p.id,
              name: `${p.first_name || ''} ${p.last_name || ''}`.trim() || p.email || p.id,
          }));
          setEmployees(employeeList);
          setFilteredEmployees(employeeList);
        }
      };
      fetchEmployees();
    }
  }, [isAdmin, currentCompany, user.id, toast]);

  useEffect(() => {
    setFilteredEmployees(
        employees.filter(employee => 
            employee.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
    );
  }, [searchTerm, employees]);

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

  const getWorkDuration = () => {
    if (!currentRecord?.clock_in_time) return "00:00:00";
    
    const clockInTime = new Date(currentRecord.clock_in_time);
    const diff = currentTime.getTime() - clockInTime.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const openAdminModal = (action: 'clock-in' | 'clock-out' | 'break') => {
    setAdminAction(action);
    setAdminModalOpen(true);
  };

  const handleAdminAction = async () => {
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
    setSelectedEmployeeId("");
    setAdminAction(null);
    setSearchTerm("");
  };

  const adminModalTitle = {
      'clock-in': 'Clock In for an Employee',
      'clock-out': 'Clock Out for an Employee',
      'break': 'Toggle Break for an Employee'
  };

  const adminModalDescription = {
      'clock-in': `Select an employee to clock them in with the activity: ${workActivity}.`,
      'clock-out': 'Select an employee to clock them out.',
      'break': 'Select an employee to start or end their break.'
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Current Status</span>
            </span>
            <Badge variant={isCheckedIn ? "default" : "secondary"}>
              {isCheckedIn ? (isOnBreak ? "On Break" : "Working") : "Not Checked In"}
            </Badge>
          </CardTitle>
          <CardDescription>
            {currentTime.toLocaleDateString()} - {currentTime.toLocaleTimeString()}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-lg">
                <Clock className="w-8 h-8 mx-auto mb-2 text-blue-600 dark:text-blue-400" />
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {getWorkDuration()}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {isCheckedIn ? "Hours Worked Today" : "Not Working"}
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-green-600 dark:text-green-400" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Location:</span>
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{locationName}</span>
                {attendanceSettings?.geofencingEnabled && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="flex items-center">
                        {isLocationAllowed ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-red-500" />
                        )}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{isLocationAllowed ? "Location is authorized" : "Location is not authorized"}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>
              
              {isCheckedIn && (
                <div className="flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Activity:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{currentRecord?.activity_type}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setActivityChangeOpen(true)}
                    className="h-6 px-2 text-xs"
                  >
                    <RefreshCw className="w-3 h-3 mr-1" />
                    Change
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Fingerprint className="w-5 h-5 text-green-600 dark:text-green-400" />
            <span>Attendance Actions</span>
          </CardTitle>
          <CardDescription>{attendanceSettings?.biometricEnabled ? "Biometric authentication may be required" : "Clock in, clock out, or take a break"}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {!isCheckedIn ? (
              isAdmin ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      disabled={isSubmitting || (attendanceSettings?.geofencingEnabled && !isLocationAllowed)}
                      className="h-16 bg-green-600 hover:bg-green-700 col-span-1 md:col-span-3"
                    >
                      {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <div className="text-center"><Clock className="w-6 h-6 mx-auto mb-1" /><div>Clock In</div></div>}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={onClockIn}>For Myself</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openAdminModal('clock-in')}>For an Employee...</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button 
                  onClick={onClockIn}
                  disabled={isSubmitting || (attendanceSettings?.geofencingEnabled && !isLocationAllowed)}
                  className="h-16 bg-green-600 hover:bg-green-700 col-span-1 md:col-span-3"
                >
                  {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <div className="text-center"><Clock className="w-6 h-6 mx-auto mb-1" /><div>Clock In</div></div>}
                </Button>
              )
            ) : (
              <>
                {isAdmin ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant={isOnBreak ? "default" : "outline"}
                        className="h-16 w-full"
                        disabled={isSubmitting || !attendanceSettings?.breakTimeTracking}
                      >
                        <div className="text-center"><Coffee className="w-6 h-6 mx-auto mb-1" /><div>{isOnBreak ? "End Break" : "Start Break"}</div></div>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={onBreakToggle}>For Myself</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => openAdminModal('break')}>For an Employee...</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button 
                    onClick={onBreakToggle}
                    variant={isOnBreak ? "default" : "outline"}
                    className="h-16"
                    disabled={isSubmitting || !attendanceSettings?.breakTimeTracking}
                  >
                    {isSubmitting && !isOnBreak ? <Loader2 className="w-6 h-6 animate-spin" /> : <div className="text-center"><Coffee className="w-6 h-6 mx-auto mb-1" /><div>{isOnBreak ? "End Break" : "Start Break"}</div></div>}
                  </Button>
                )}
                
                {isAdmin ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="destructive"
                        className="h-16 w-full"
                        disabled={isSubmitting}
                      >
                         {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <div className="text-center"><LogOut className="w-6 h-6 mx-auto mb-1" /><div>Clock Out</div></div>}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => handleClockOut()}>For Myself</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => openAdminModal('clock-out')}>For an Employee...</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button 
                    onClick={() => handleClockOut()}
                    variant="destructive"
                    className="h-16"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <div className="text-center"><LogOut className="w-6 h-6 mx-auto mb-1" /><div>Clock Out</div></div>}
                  </Button>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {!isCheckedIn && (
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <span>Select Activity for Clock-In</span>
            </CardTitle>
            <CardDescription>Choose your activity before clocking in.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {activities.map((activity) => (
                <Button
                  key={activity}
                  variant={workActivity === activity ? "default" : "outline"}
                  onClick={() => handleActivityChange(activity)}
                  className="h-12"
                >
                  {activity}
                </Button>
              ))}
            </div>
            {activities.length === 0 && (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No activities configured. Please contact your administrator.</p>
              </div>
            )}
          </CardContent>
        </Card>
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
      
      {isAdmin && (
        <Dialog open={adminModalOpen} onOpenChange={setAdminModalOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{adminModalTitle[adminAction!]}</DialogTitle>
                    <DialogDescription>{adminModalDescription[adminAction!]}</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <Input 
                        placeholder="Search employee..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Select onValueChange={setSelectedEmployeeId} value={selectedEmployeeId}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select an employee" />
                        </SelectTrigger>
                        <SelectContent>
                            {filteredEmployees.length > 0 ? filteredEmployees.map(employee => (
                                <SelectItem key={employee.id} value={employee.id}>{employee.name}</SelectItem>
                            )) : <div className="p-2 text-sm text-gray-500">No employees found.</div>}
                        </SelectContent>
                    </Select>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setAdminModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleAdminAction} disabled={isSubmitting || !selectedEmployeeId}>
                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Action"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
