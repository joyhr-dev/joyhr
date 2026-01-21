import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { AttendanceDateModal } from './AttendanceDateModal';
import { cn } from '@/lib/utils';

interface AttendanceCalendarProps {
  companyId: string;
}

interface LeaveTypeInfo {
  leaveTypeId: string;
  leaveTypeName: string;
  color: string;
  count: number;
}

interface LeaveData {
  date: string;
  employeeIds: string[];
  count: number;
  leaveTypes: LeaveTypeInfo[];
}

interface AttendanceData {
  date: string;
  presentIds: string[];
  absentIds: string[];
  lateIds: string[];
  manualClockInIds: string[];
  irregularIds: string[];
}

export const AttendanceCalendar = ({ companyId }: AttendanceCalendarProps) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'leave' | 'attendance'>('attendance');
  const [leaveData, setLeaveData] = useState<Record<string, LeaveData>>({});
  const [attendanceData, setAttendanceData] = useState<Record<string, AttendanceData>>({});
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Get first day of month and number of days
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const days: (Date | null)[] = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days in the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  }, [year, month, startingDayOfWeek, daysInMonth]);

  useEffect(() => {
    fetchCalendarData();
    
    // Listen for attendance updates
    const handleAttendanceUpdate = () => {
      fetchCalendarData();
    };

    window.addEventListener('attendance-updated', handleAttendanceUpdate);
    return () => {
      window.removeEventListener('attendance-updated', handleAttendanceUpdate);
    };
  }, [companyId, year, month]);

  const fetchCalendarData = async () => {
    if (!companyId) return;
    
    setIsLoading(true);
    try {
      const startDate = new Date(year, month, 1);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(year, month + 1, 0);
      endDate.setHours(23, 59, 59, 999);

      // Fetch leave types for colors
      const { data: leaveTypes } = await supabase
        .from('leave_types')
        .select('id, name, color')
        .eq('company_id', companyId)
        .eq('is_active', true);

      const leaveTypeMap = new Map<string, { name: string; color: string }>();
      const leaveTypeMapByName = new Map<string, { name: string; color: string }>();
      leaveTypes?.forEach(lt => {
        leaveTypeMap.set(lt.id, { name: lt.name, color: lt.color || '#3b82f6' });
        leaveTypeMapByName.set(lt.name.toLowerCase(), { name: lt.name, color: lt.color || '#3b82f6' });
      });

      // Fetch leave requests for the month with leave_type information
      const { data: leaveRequests } = await supabase
        .from('leave_requests')
        .select('employee_id, start_date, end_date, status, leave_type, leave_type_id')
        .eq('company_id', companyId)
        .eq('status', 'approved')
        .lte('start_date', endDate.toISOString().split('T')[0])
        .gte('end_date', startDate.toISOString().split('T')[0]);

      // Process leave data with leave types
      const leaveMap: Record<string, LeaveData> = {};
      if (leaveRequests) {
        leaveRequests.forEach(leave => {
          const start = new Date(leave.start_date);
          const end = new Date(leave.end_date);
          
          // Use leave_type_id if available, otherwise use leave_type text
          const leaveTypeKey = leave.leave_type_id || leave.leave_type;
          
          // Get leave type info (use leave_type_id if available, otherwise fallback to text/name)
          let leaveTypeInfo;
          if (leave.leave_type_id) {
            leaveTypeInfo = leaveTypeMap.get(leave.leave_type_id);
          } else if (leave.leave_type) {
            // Try to match by name (case-insensitive)
            leaveTypeInfo = leaveTypeMapByName.get(leave.leave_type.toLowerCase());
            if (!leaveTypeInfo) {
              // If not found by name, use default color
              leaveTypeInfo = { name: leave.leave_type, color: '#3b82f6' };
            }
          } else {
            leaveTypeInfo = { name: 'Unknown', color: '#3b82f6' };
          }
          
          if (!leaveTypeInfo) {
            leaveTypeInfo = { name: 'Unknown', color: '#3b82f6' };
          }
          
          for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split('T')[0];
            if (!leaveMap[dateStr]) {
              leaveMap[dateStr] = { 
                date: dateStr, 
                employeeIds: [], 
                count: 0,
                leaveTypes: []
              };
            }
            if (leave.employee_id && !leaveMap[dateStr].employeeIds.includes(leave.employee_id)) {
              leaveMap[dateStr].employeeIds.push(leave.employee_id);
              leaveMap[dateStr].count++;
            }
            
            // Add leave type information
            let leaveTypeEntry = leaveMap[dateStr].leaveTypes.find(lt => 
              lt.leaveTypeId === leaveTypeKey
            );
            if (!leaveTypeEntry) {
              leaveTypeEntry = {
                leaveTypeId: leaveTypeKey,
                leaveTypeName: leaveTypeInfo.name,
                color: leaveTypeInfo.color,
                count: 0
              };
              leaveMap[dateStr].leaveTypes.push(leaveTypeEntry);
            }
            leaveTypeEntry.count++;
          }
        });
      }
      setLeaveData(leaveMap);

      // Fetch all employees in company
      const { data: companyUsers } = await supabase
        .from('company_users')
        .select('user_id')
        .eq('company_id', companyId)
        .eq('is_active', true);

      const employeeIds = companyUsers?.map(cu => cu.user_id) || [];

      // Fetch all eligible employees (including those without user accounts)
      const { data: allEmployees } = await supabase
        .from('employees')
        .select('id')
        .eq('company_id', companyId)
        .in('employment_status', ['no_user_account', 'probation', 'active', 'permanent']);

      const allEmployeeIds = new Set<string>();
      // Add user IDs from company_users
      employeeIds.forEach(id => allEmployeeIds.add(id));
      // Add employee record IDs
      allEmployees?.forEach(emp => allEmployeeIds.add(emp.id));

      // Fetch attendance records for the month (both user_id and employee_id)
      const { data: attendanceRecords } = await supabase
        .from('attendance_records')
        .select('user_id, employee_id, clock_in_time, clock_out_time, notes, company_id')
        .eq('company_id', companyId)
        .gte('clock_in_time', startDate.toISOString())
        .lte('clock_in_time', endDate.toISOString());

      // Process attendance data
      const attendanceMap: Record<string, AttendanceData> = {};
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateStr = date.toISOString().split('T')[0];
        
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);

        const dayRecords = attendanceRecords?.filter(ar => {
          const recordDate = new Date(ar.clock_in_time);
          return recordDate >= dayStart && recordDate <= dayEnd;
        }) || [];

        // Collect present IDs and categorize by status
        const presentIds = new Set<string>();
        const lateIds = new Set<string>();
        const manualClockInIds = new Set<string>();
        const irregularIds = new Set<string>();
        
        dayRecords.forEach(ar => {
          const id = ar.user_id || ar.employee_id;
          if (!id) return;
          
          presentIds.add(id);
          
          // Check if manual clock-in (has notes indicating admin action)
          if (ar.notes && (ar.notes.includes('admin') || ar.notes.includes('Clocked in by admin'))) {
            manualClockInIds.add(id);
          }
          
          // Check if late (clocked in after 9:00 AM)
          const clockInTime = new Date(ar.clock_in_time);
          if (clockInTime.getHours() > 9 || (clockInTime.getHours() === 9 && clockInTime.getMinutes() > 0)) {
            lateIds.add(id);
          }
          
          // Check if irregular (clocked in but no clock out, or very short duration)
          if (!ar.clock_out_time) {
            // Still clocked in - might be irregular if it's not today
            const today = new Date();
            const isToday = dateStr === today.toISOString().split('T')[0];
            if (!isToday) {
              irregularIds.add(id);
            }
          } else {
            // Check if duration is too short (less than 4 hours) or too long (more than 12 hours)
            const clockOutTime = new Date(ar.clock_out_time);
            const durationHours = (clockOutTime.getTime() - clockInTime.getTime()) / (1000 * 60 * 60);
            if (durationHours < 4 || durationHours > 12) {
              irregularIds.add(id);
            }
          }
        });

        const absentIds = Array.from(allEmployeeIds).filter(id => !presentIds.has(id));

        attendanceMap[dateStr] = {
          date: dateStr,
          presentIds: Array.from(presentIds),
          absentIds,
          lateIds: Array.from(lateIds),
          manualClockInIds: Array.from(manualClockInIds),
          irregularIds: Array.from(irregularIds),
        };
      }
      setAttendanceData(attendanceMap);

    } catch (error) {
      console.error('Error fetching calendar data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const getDayDisplay = (date: Date | null) => {
    if (!date) return null;
    
    const dateStr = date.toISOString().split('T')[0];
    
    if (viewMode === 'leave') {
      const leave = leaveData[dateStr];
      return leave ? leave.count : 0;
    } else {
      // Don't show absent count in attendance mode - use hover tooltip instead
      return null;
    }
  };

  const getDayTooltip = (date: Date | null): string => {
    if (!date) return '';
    
    const dateStr = date.toISOString().split('T')[0];
    
    if (viewMode === 'leave') {
      const leave = leaveData[dateStr];
      if (!leave || leave.count === 0) return 'No leaves';
      
      const parts: string[] = [];
      leave.leaveTypes.forEach(lt => {
        parts.push(`${lt.leaveTypeName}: ${lt.count}`);
      });
      return parts.join(' • ') || 'No data';
    } else {
      const attendance = attendanceData[dateStr];
      if (!attendance) return '';
      
      const parts: string[] = [];
      if (attendance.presentIds.length > 0) {
        parts.push(`Present: ${attendance.presentIds.length}`);
      }
      if (attendance.absentIds.length > 0) {
        parts.push(`Absent: ${attendance.absentIds.length}`);
      }
      if (attendance.lateIds.length > 0) {
        parts.push(`Late: ${attendance.lateIds.length}`);
      }
      if (attendance.manualClockInIds.length > 0) {
        parts.push(`Manual: ${attendance.manualClockInIds.length}`);
      }
      if (attendance.irregularIds.length > 0) {
        parts.push(`Irregular: ${attendance.irregularIds.length}`);
      }
      
      return parts.join(' • ') || 'No data';
    }
  };

  const getDayClassName = (date: Date | null) => {
    if (!date) return '';
    
    const dateStr = date.toISOString().split('T')[0];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dateOnly = new Date(date);
    dateOnly.setHours(0, 0, 0, 0);
    const isToday = dateOnly.getTime() === today.getTime();
    
    if (viewMode === 'leave') {
      const leave = leaveData[dateStr];
      const hasLeave = leave && leave.count > 0;
      
      return cn(
        'h-10 w-10 rounded-md flex items-center justify-center text-sm font-medium transition-colors relative',
        isToday && 'border-2 border-blue-500',
        hasLeave && 'text-white dark:text-white',
        !hasLeave && !isToday && 'hover:bg-gray-100 dark:hover:bg-gray-800',
        !hasLeave && isToday && 'bg-transparent',
        'cursor-pointer'
      );
    } else {
      const attendance = attendanceData[dateStr];
      if (!attendance) {
        return cn(
          'h-10 w-10 rounded-md flex items-center justify-center text-sm font-medium transition-colors relative',
          isToday && 'border-2 border-blue-500 bg-transparent',
          !isToday && 'hover:bg-gray-100 dark:hover:bg-gray-800',
          'cursor-pointer'
        );
      }
      
      // Determine status color priority: irregular > late > manual > absent > present
      const hasIrregular = attendance.irregularIds.length > 0;
      const hasLate = attendance.lateIds.length > 0;
      const hasManual = attendance.manualClockInIds.length > 0;
      const hasAbsent = attendance.absentIds.length > 0;
      const hasPresent = attendance.presentIds.length > 0;
      
      let statusColor = '';
      if (hasIrregular) {
        statusColor = 'bg-purple-100 dark:bg-purple-900 text-purple-900 dark:text-purple-100';
      } else if (hasLate) {
        statusColor = 'bg-yellow-100 dark:bg-yellow-900 text-yellow-900 dark:text-yellow-100';
      } else if (hasManual) {
        statusColor = 'bg-cyan-100 dark:bg-cyan-900 text-cyan-900 dark:text-cyan-100';
      } else if (hasAbsent) {
        statusColor = 'bg-red-100 dark:bg-red-900 text-red-900 dark:text-red-100';
      } else if (hasPresent) {
        statusColor = 'bg-green-100 dark:bg-green-900 text-green-900 dark:text-green-100';
      }
      
      return cn(
        'h-10 w-10 rounded-md flex items-center justify-center text-sm font-medium transition-colors relative',
        isToday && 'border-2 border-blue-500',
        statusColor, // Apply status color for both today and other days
        !statusColor && !isToday && 'hover:bg-gray-100 dark:hover:bg-gray-800',
        'cursor-pointer'
      );
    }
  };

  const getDayStyle = (date: Date | null): React.CSSProperties => {
    if (!date) return {};
    
    const dateStr = date.toISOString().split('T')[0];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dateOnly = new Date(date);
    dateOnly.setHours(0, 0, 0, 0);
    const isToday = dateOnly.getTime() === today.getTime();
    
    if (viewMode === 'leave') {
      const leave = leaveData[dateStr];
      const hasLeave = leave && leave.count > 0;
      
      if (!hasLeave) return {};
      
      // Apply leave type colors, even for today (background will show through)
      if (leave.leaveTypes.length > 1) {
        // Create gradient from multiple colors
        const colors = leave.leaveTypes.map(lt => lt.color).join(', ');
        return {
          background: `linear-gradient(135deg, ${colors})`
        };
      } else if (leave.leaveTypes.length === 1) {
        return {
          backgroundColor: leave.leaveTypes[0].color
        };
      }
    }
    
    return {};
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <CalendarIcon className="w-5 h-5" />
                <span>Monthly Calendar</span>
              </CardTitle>
              <CardDescription>
                View {viewMode === 'leave' ? 'leave requests' : 'attendance status'} for {monthNames[month]} {year}
              </CardDescription>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Label htmlFor="view-mode" className="text-sm">
                  {viewMode === 'leave' ? 'Leave' : 'Attendance'}
                </Label>
                <Switch
                  id="view-mode"
                  checked={viewMode === 'attendance'}
                  onCheckedChange={(checked) => setViewMode(checked ? 'attendance' : 'leave')}
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Month Navigation */}
            <div className="flex items-center justify-between">
              <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h3 className="text-lg font-semibold">
                {monthNames[month]} {year}
              </h3>
              <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            {/* Calendar Grid */}
            {isLoading ? (
              <div className="h-64 flex items-center justify-center">
                <p className="text-gray-500">Loading calendar data...</p>
              </div>
            ) : (
              <div className="space-y-2">
                {/* Week day headers */}
                <div className="grid grid-cols-7 gap-2">
                  {weekDays.map(day => (
                    <div key={day} className="text-center text-sm font-medium text-gray-600 dark:text-gray-400 py-2">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar days */}
                <div className="grid grid-cols-7 gap-2">
                  {calendarDays.map((date, idx) => {
                    const tooltip = getDayTooltip(date);
                    const dayStyle = getDayStyle(date);
                    return (
                      <div
                        key={idx}
                        className={getDayClassName(date)}
                        style={dayStyle}
                        onClick={() => date && setSelectedDate(date)}
                        title={tooltip}
                      >
                        {date ? (
                          <>
                            <div className="flex flex-col items-center">
                              <span>{date.getDate()}</span>
                              {viewMode === 'leave' && getDayDisplay(date) !== null && getDayDisplay(date)! > 0 && (
                                <span className="text-xs mt-0.5">{getDayDisplay(date)}</span>
                              )}
                            </div>
                          </>
                        ) : null}
                      </div>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="flex items-center justify-center flex-wrap gap-4 pt-4 border-t text-sm">
                  {viewMode === 'leave' ? (
                    <>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded bg-orange-100 dark:bg-orange-900 border border-orange-300 dark:border-orange-700"></div>
                        <span>On Leave</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded bg-blue-100 dark:bg-blue-900 border-2 border-blue-500"></div>
                        <span>Today</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded bg-green-100 dark:bg-green-900 border border-green-300 dark:border-green-700"></div>
                        <span>Present</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded bg-red-100 dark:bg-red-900 border border-red-300 dark:border-red-700"></div>
                        <span>Absent</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded bg-yellow-100 dark:bg-yellow-900 border border-yellow-300 dark:border-yellow-700"></div>
                        <span>Late</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded bg-cyan-100 dark:bg-cyan-900 border border-cyan-300 dark:border-cyan-700"></div>
                        <span>Manual Clock-In</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded bg-purple-100 dark:bg-purple-900 border border-purple-300 dark:border-purple-700"></div>
                        <span>Irregular</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded bg-blue-100 dark:bg-blue-900 border-2 border-blue-500"></div>
                        <span>Today</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {selectedDate && (
        <AttendanceDateModal
          date={selectedDate}
          companyId={companyId}
          viewMode={viewMode}
          isOpen={!!selectedDate}
          onClose={() => setSelectedDate(null)}
        />
      )}
    </>
  );
};

