
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Calendar,
  Clock,
  Download,
  Filter,
  MapPin,
  Search,
  User,
  FileText,
  CheckCircle,
  XCircle,
  Inbox
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface TimesheetsProps {
  user: User;
}

interface TimesheetEntry {
  id: string;
  employeeName: string;
  date: string;
  clockIn: string;
  clockOut: string;
  breakStart?: string;
  breakEnd?: string;
  totalHours: number;
  overtime: number;
  location: string;
  activity: string;
  status: 'pending' | 'approved' | 'rejected';
  approvingOfficer?: string;
  processingOfficer?: string;
}

const NoDataState = ({ title, description, icon: Icon }: { title: string; description: string; icon: any }) => (
  <div className="flex flex-col items-center justify-center h-64 text-center">
    <Icon className="w-12 h-12 text-gray-400 mb-4" />
    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">{title}</h3>
    <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
  </div>
);

export const Timesheets = ({ user }: TimesheetsProps) => {
  const { toast } = useToast();
  
  const [selectedEmployee, setSelectedEmployee] = useState("all");
  const [selectedPeriod, setSelectedPeriod] = useState("Jun 2025");
  const [customFromDate, setCustomFromDate] = useState("01/06/2025");
  const [customToDate, setCustomToDate] = useState("16/06/2025");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [approvingOfficer, setApprovingOfficer] = useState("");
  const [processingOfficer, setProcessingOfficer] = useState("");
  const [activeTab, setActiveTab] = useState("timesheet");

  // Real data state
  const [timesheetEntries, setTimesheetEntries] = useState<TimesheetEntry[]>([]);
  const [employees, setEmployees] = useState<string[]>(["All Employees"]);
  const [periods, setPeriods] = useState<string[]>(["Current Month", "Previous Month", "Custom"]);
  const [locations, setLocations] = useState<string[]>(["All Locations"]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTimesheetData = async () => {
      try {
        setLoading(true);
        
        // Fetch attendance records for timesheet data
        // Join with employees to get employee names
        const { data: attendanceRecords, error: attendanceError } = await supabase
          .from('attendance_records')
          .select(`
            *,
            employees:employee_id(full_name, employee_id),
            profiles:user_id(first_name, last_name, email)
          `)
          .order('clock_in_time', { ascending: false })
          .limit(50);

        if (attendanceError) {
          console.error('Error fetching attendance records:', attendanceError);
        }

        // Convert attendance records to timesheet entries
        const entries = await Promise.all(
          (attendanceRecords || []).map(async (record) => {
            let employeeName = 'Unknown Employee';
            
            // Get employee name from employees table if employee_id is set
            if (record.employee_id) {
              const { data: empData } = await supabase
                .from('employees')
                .select('full_name, employee_id')
                .eq('id', record.employee_id)
                .single();
              
              if (empData) {
                employeeName = empData.full_name || 'Unknown Employee';
              }
            } 
            // Get employee name from profiles if user_id is set
            else if (record.user_id) {
              const { data: profileData } = await supabase
                .from('profiles')
                .select('first_name, last_name, email')
                .eq('id', record.user_id)
                .single();
              
              if (profileData) {
                employeeName = `${profileData.first_name || ''} ${profileData.last_name || ''}`.trim() || profileData.email || 'Unknown Employee';
              }
            }

            // Calculate date from clock_in_time
            const date = record.clock_in_time ? new Date(record.clock_in_time).toISOString().split('T')[0] : 'N/A';
            
            // Calculate total hours if both clock in and out times exist
            let totalHours = 0;
            if (record.clock_in_time && record.clock_out_time) {
              const clockIn = new Date(record.clock_in_time);
              const clockOut = new Date(record.clock_out_time);
              const diffMs = clockOut.getTime() - clockIn.getTime();
              totalHours = Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100;
            }

            return {
              id: record.id,
              employeeName,
              date,
              clockIn: record.clock_in_time || 'N/A',
              clockOut: record.clock_out_time || 'N/A',
              breakStart: record.break_start_time || 'N/A',
              breakEnd: record.break_end_time || 'N/A',
              totalHours,
              overtime: 0, // Calculate overtime if needed
              location: record.location_address || 'Office',
              activity: record.activity_type || 'Work',
              status: record.status || 'pending',
              approvingOfficer: 'N/A',
              processingOfficer: 'N/A'
            };
          })
        );

        setTimesheetEntries(entries);

        // Fetch employees for filter
        const { data: employeeData, error: employeeError } = await supabase
          .from('employees')
          .select('full_name');

        if (employeeError) {
          console.error('Error fetching employees:', employeeError);
        }

        const employeeNames = employeeData?.map(emp => emp.full_name).filter(Boolean) || [];
        setEmployees(["All Employees", ...employeeNames]);

      } catch (error) {
        console.error('Error fetching timesheet data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTimesheetData();

    // Listen for attendance updates
    const handleAttendanceUpdate = () => {
      fetchTimesheetData();
    };

    window.addEventListener('attendance-updated', handleAttendanceUpdate);
    return () => {
      window.removeEventListener('attendance-updated', handleAttendanceUpdate);
    };
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Approved</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">Pending</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleApplyFilters = () => {
    toast({
      title: "Filters Applied",
      description: "Timesheet data has been updated based on your filter criteria.",
    });
  };

  const handleExport = () => {
    toast({
      title: "Export Started",
      description: "Timesheet data is being exported. You'll receive a download link shortly.",
    });
  };

  const handleApproval = (id: string, action: 'approve' | 'reject') => {
    toast({
      title: `Timesheet ${action === 'approve' ? 'Approved' : 'Rejected'}`,
      description: `The timesheet entry has been ${action}d successfully.`,
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Timesheets</h2>
          <p className="text-gray-600 dark:text-gray-400">View and manage employee timesheets</p>
        </div>
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Timesheets</h2>
        <p className="text-gray-600 dark:text-gray-400">View and manage employee timesheets</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="timesheet" className="flex items-center space-x-2">
            <FileText className="w-4 h-4" />
            <span>Timesheet</span>
          </TabsTrigger>
          <TabsTrigger value="action-history" className="flex items-center space-x-2">
            <Clock className="w-4 h-4" />
            <span>Action History</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="timesheet">
          {/* Filters Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Filter className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>Timesheet Filters</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                {/* Timesheet for */}
                <div className="space-y-2">
                  <Label htmlFor="employee">Timesheet for</Label>
                  <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((employee) => (
                        <SelectItem key={employee} value={employee.toLowerCase().replace(' ', '_')}>
                          {employee}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Period */}
                <div className="space-y-2">
                  <Label htmlFor="period">Period</Label>
                  <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select period" />
                    </SelectTrigger>
                    <SelectContent>
                      {periods.map((period) => (
                        <SelectItem key={period} value={period}>{period}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Custom Date Range */}
                {selectedPeriod === "Custom" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="fromDate">From</Label>
                      <Input
                        id="fromDate"
                        type="date"
                        value={customFromDate}
                        onChange={(e) => setCustomFromDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="toDate">To</Label>
                      <Input
                        id="toDate"
                        type="date"
                        value={customToDate}
                        onChange={(e) => setCustomToDate(e.target.value)}
                      />
                    </div>
                  </>
                )}

                {/* Location */}
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Locations" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((location) => (
                        <SelectItem key={location} value={location.toLowerCase().replace(' ', '_')}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Approving Officer */}
                <div className="space-y-2">
                  <Label htmlFor="approvingOfficer">Approving Officer</Label>
                  <Select value={approvingOfficer} onValueChange={setApprovingOfficer}>
                    <SelectTrigger>
                      <SelectValue placeholder="Please Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sarah_manager">Sarah Manager</SelectItem>
                      <SelectItem value="david_lead">David Lead</SelectItem>
                      <SelectItem value="hr_admin">HR Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Processing Officer */}
                <div className="space-y-2">
                  <Label htmlFor="processingOfficer">Processing Officer</Label>
                  <Select value={processingOfficer} onValueChange={setProcessingOfficer}>
                    <SelectTrigger>
                      <SelectValue placeholder="Please Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hr_admin">HR Admin</SelectItem>
                      <SelectItem value="payroll_admin">Payroll Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <Button onClick={handleApplyFilters} className="bg-blue-600 hover:bg-blue-700">
                  Apply
                </Button>
                <Button variant="outline" onClick={handleExport}>
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Timesheet Data Table */}
          <Card>
            <CardHeader>
              <CardTitle>Timesheet Entries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Clock In</TableHead>
                      <TableHead>Clock Out</TableHead>
                      <TableHead>Break</TableHead>
                      <TableHead>Total Hours</TableHead>
                      <TableHead>Overtime</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Activity</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {timesheetEntries.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <User className="w-4 h-4 text-gray-500" />
                            <span className="font-medium">{entry.employeeName}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-gray-500" />
                            <span>{new Date(entry.date).toLocaleDateString()}</span>
                          </div>
                        </TableCell>
                        <TableCell>{entry.clockIn}</TableCell>
                        <TableCell>{entry.clockOut}</TableCell>
                        <TableCell>
                          {entry.breakStart && entry.breakEnd ? 
                            `${entry.breakStart} - ${entry.breakEnd}` : 
                            '-'
                          }
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4 text-gray-500" />
                            <span>{entry.totalHours}h</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className={entry.overtime > 0 ? "text-orange-600 font-medium" : ""}>
                            {entry.overtime}h
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <MapPin className="w-4 h-4 text-gray-500" />
                            <span className="text-sm">{entry.location}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{entry.activity}</span>
                        </TableCell>
                        <TableCell>{getStatusBadge(entry.status)}</TableCell>
                        <TableCell>
                          {entry.status === 'pending' && (
                            <div className="flex space-x-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="text-green-600 border-green-600 hover:bg-green-50"
                                onClick={() => handleApproval(entry.id, 'approve')}
                              >
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Approve
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="text-red-600 border-red-600 hover:bg-red-50"
                                onClick={() => handleApproval(entry.id, 'reject')}
                              >
                                <XCircle className="w-3 h-3 mr-1" />
                                Reject
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="action-history">
          <Card>
            <CardHeader>
              <CardTitle>Action History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Action history entries would go here */}
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Clock className="w-8 h-8 mx-auto mb-2" />
                  <p>No action history available</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
