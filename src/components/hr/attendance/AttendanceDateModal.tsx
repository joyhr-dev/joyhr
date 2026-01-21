import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { Search, X, CheckCircle2, XCircle, Calendar } from 'lucide-react';
import { format } from 'date-fns';

interface AttendanceDateModalProps {
  date: Date;
  companyId: string;
  viewMode: 'leave' | 'attendance';
  isOpen: boolean;
  onClose: () => void;
}

interface EmployeeInfo {
  id: string; // Can be user_id (from profiles) or employee record id
  name: string;
  email: string;
  department: string;
  workLocation: string;
  employeeId?: string;
  employeeRecordId?: string; // employees.id for employees without user accounts
}

interface AttendanceInfo extends EmployeeInfo {
  status: 'present' | 'absent';
  clockInTime?: string;
  clockOutTime?: string;
}

interface LeaveInfo extends EmployeeInfo {
  leaveType: string;
  startDate: string;
  endDate: string;
}

export const AttendanceDateModal = ({
  date,
  companyId,
  viewMode,
  isOpen,
  onClose,
}: AttendanceDateModalProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [employees, setEmployees] = useState<EmployeeInfo[]>([]);
  const [attendanceData, setAttendanceData] = useState<AttendanceInfo[]>([]);
  const [leaveData, setLeaveData] = useState<LeaveInfo[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [workLocations, setWorkLocations] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchDateData();
    }
  }, [date, companyId, viewMode, isOpen]);

  const fetchDateData = async () => {
    setIsLoading(true);
    try {
      const dateStr = date.toISOString().split('T')[0];
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);

      // Fetch all employees with eligible employment status (including those without user accounts)
      const allowedStatuses = ['no_user_account', 'probation', 'active', 'permanent'];
      const { data: allEmployees } = await supabase
        .from('employees')
        .select('id, full_name, email, department, work_location, employee_id, employment_status')
        .eq('company_id', companyId)
        .in('employment_status', allowedStatuses);

      // Fetch all users in company_users for employees with accounts
      const { data: companyUsers } = await supabase
        .from('company_users')
        .select('user_id')
        .eq('company_id', companyId)
        .eq('is_active', true);

      const userIds = companyUsers?.map(cu => cu.user_id) || [];

      // Fetch profiles for employees with user accounts
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, email, department')
        .in('id', userIds);

      // Create employee map - include both employees with and without user accounts
      const employeeMap: Record<string, EmployeeInfo> = {};
      const deptSet = new Set<string>();
      const locationSet = new Set<string>();

      // First, add employees with user accounts (use profile.id as key)
      profiles?.forEach(profile => {
        const emp = allEmployees?.find(e => e.email === profile.email || e.id === profile.employee_id);
        const employee: EmployeeInfo = {
          id: profile.id, // Use profile.id (user_id) as identifier
          name: `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || profile.email || emp?.full_name || 'Unknown',
          email: profile.email || emp?.email || '',
          department: profile.department || emp?.department || 'N/A',
          workLocation: emp?.work_location || 'N/A',
          employeeId: emp?.employee_id || undefined,
          employeeRecordId: emp?.id,
        };
        employeeMap[profile.id] = employee;
        if (employee.department) deptSet.add(employee.department);
        if (employee.workLocation) locationSet.add(employee.workLocation);
      });

      // Then, add employees without user accounts (use employee.id as key)
      allEmployees?.forEach(emp => {
        // Skip if already added (has user account) - match by email only
        const hasAccount = profiles?.some(p => p.email === emp.email);
        if (!hasAccount) {
          const employee: EmployeeInfo = {
            id: emp.id, // Use employee.id as identifier for employees without accounts
            name: emp.full_name || 'Unknown',
            email: emp.email || '',
            department: emp.department || 'N/A',
            workLocation: emp.work_location || 'N/A',
            employeeId: emp.employee_id || undefined,
            employeeRecordId: emp.id,
          };
          employeeMap[emp.id] = employee;
          if (employee.department) deptSet.add(employee.department);
          if (employee.workLocation) locationSet.add(employee.workLocation);
        }
      });

      setEmployees(Object.values(employeeMap));
      setDepartments(['all', ...Array.from(deptSet).sort()]);
      setWorkLocations(['all', ...Array.from(locationSet).sort()]);

      if (viewMode === 'attendance') {
        // Fetch attendance records for the date (both user_id and employee_id)
        const { data: attendanceRecords } = await supabase
          .from('attendance_records')
          .select('user_id, employee_id, clock_in_time, clock_out_time')
          .eq('company_id', companyId)
          .gte('clock_in_time', dayStart.toISOString())
          .lte('clock_in_time', dayEnd.toISOString());

        // Create sets of present IDs (both user_id and employee_id)
        const presentUserIds = new Set(attendanceRecords?.filter(ar => ar.user_id).map(ar => ar.user_id) || []);
        const presentEmployeeIds = new Set(attendanceRecords?.filter(ar => ar.employee_id).map(ar => ar.employee_id) || []);
        const attendanceMap: Record<string, any> = {};

        attendanceRecords?.forEach(ar => {
          const key = ar.user_id || ar.employee_id;
          if (key) {
            attendanceMap[key] = {
              clockInTime: ar.clock_in_time,
              clockOutTime: ar.clock_out_time,
            };
          }
        });

        const attendanceInfo: AttendanceInfo[] = Object.values(employeeMap).map(emp => {
          // Check if employee is present by either user_id or employee record id
          const isPresentByUserId = presentUserIds.has(emp.id);
          const isPresentByEmployeeId = emp.employeeRecordId && presentEmployeeIds.has(emp.employeeRecordId);
          const isPresent = isPresentByUserId || isPresentByEmployeeId;
          
          // Find attendance record by either user_id or employee_id
          const attendanceKey = isPresentByUserId ? emp.id : (emp.employeeRecordId || emp.id);
          
          return {
            ...emp,
            status: isPresent ? 'present' : 'absent',
            clockInTime: attendanceMap[attendanceKey]?.clockInTime,
            clockOutTime: attendanceMap[attendanceKey]?.clockOutTime,
          };
        });

        setAttendanceData(attendanceInfo);
      } else {
        // Fetch leave requests for the date
        const { data: leaveRequests } = await supabase
          .from('leave_requests')
          .select('employee_id, leave_type, start_date, end_date')
          .eq('company_id', companyId)
          .eq('status', 'approved')
          .lte('start_date', dateStr)
          .gte('end_date', dateStr);

        const leaveInfo: LeaveInfo[] = (leaveRequests || [])
          .filter(lr => {
            const emp = Object.values(employeeMap).find(e => e.id === lr.employee_id);
            return emp;
          })
          .map(lr => {
            const emp = Object.values(employeeMap).find(e => e.id === lr.employee_id)!;
            return {
              ...emp,
              leaveType: lr.leave_type,
              startDate: lr.start_date,
              endDate: lr.end_date,
            };
          });

        setLeaveData(leaveInfo);
      }
    } catch (error) {
      console.error('Error fetching date data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredData = () => {
    let data = viewMode === 'attendance' ? attendanceData : leaveData;

    // Filter by search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      data = data.filter(item =>
        item.name.toLowerCase().includes(term) ||
        item.email.toLowerCase().includes(term) ||
        item.employeeId?.toLowerCase().includes(term)
      );
    }

    // Filter by department
    if (selectedDepartment !== 'all') {
      data = data.filter(item => item.department === selectedDepartment);
    }

    // Filter by work location
    if (selectedLocation !== 'all') {
      data = data.filter(item => item.workLocation === selectedLocation);
    }

    return data;
  };

  const filtered = filteredData();
  const presentCount = viewMode === 'attendance'
    ? filtered.filter(e => e.status === 'present').length
    : 0;
  const absentCount = viewMode === 'attendance'
    ? filtered.filter(e => e.status === 'absent').length
    : filtered.length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>
              {format(date, 'EEEE, MMMM d, yyyy')} - {viewMode === 'leave' ? 'On Leave' : 'Attendance'}
            </span>
          </DialogTitle>
          <DialogDescription>
            {viewMode === 'attendance'
              ? `Showing employees present and absent for this date`
              : `Showing employees on leave for this date`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name, email, or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2 top-2.5"
                  >
                    <X className="h-4 w-4 text-gray-400" />
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Department</Label>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger>
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map(dept => (
                    <SelectItem key={dept} value={dept}>
                      {dept === 'all' ? 'All Departments' : dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Work Location</Label>
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger>
                  <SelectValue placeholder="All Locations" />
                </SelectTrigger>
                <SelectContent>
                  {workLocations.map(loc => (
                    <SelectItem key={loc} value={loc}>
                      {loc === 'all' ? 'All Locations' : loc}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Summary */}
          <div className="flex items-center space-x-4">
            <Badge variant="outline" className="text-green-700 dark:text-green-400">
              {viewMode === 'attendance' ? `Present: ${presentCount}` : `On Leave: ${absentCount}`}
            </Badge>
            {viewMode === 'attendance' && (
              <Badge variant="outline" className="text-red-700 dark:text-red-400">
                Absent: {absentCount}
              </Badge>
            )}
            <Badge variant="outline">
              Total: {filtered.length}
            </Badge>
          </div>

          {/* Employee List */}
          {isLoading ? (
            <div className="py-8 text-center text-gray-500">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="py-8 text-center text-gray-500">
              No employees found matching the criteria
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Employee
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Department
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Work Location
                      </th>
                      {viewMode === 'attendance' ? (
                        <>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Clock In
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Clock Out
                          </th>
                        </>
                      ) : (
                        <>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Leave Type
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Period
                          </th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                    {filtered.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                              {item.name}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {item.email}
                            </div>
                            {item.employeeId && (
                              <div className="text-xs text-gray-400 dark:text-gray-500">
                                ID: {item.employeeId}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {item.department}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {item.workLocation}
                        </td>
                        {viewMode === 'attendance' ? (
                          <>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {item.status === 'present' ? (
                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Present
                                </Badge>
                              ) : (
                                <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100">
                                  <XCircle className="w-3 h-3 mr-1" />
                                  Absent
                                </Badge>
                              )}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                              {item.clockInTime
                                ? format(new Date(item.clockInTime), 'HH:mm')
                                : '-'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                              {item.clockOutTime
                                ? format(new Date(item.clockOutTime), 'HH:mm')
                                : '-'}
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                              {item.leaveType}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                              {format(new Date(item.startDate), 'MMM d')} -{' '}
                              {format(new Date(item.endDate), 'MMM d, yyyy')}
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

