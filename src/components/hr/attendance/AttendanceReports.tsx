
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Calendar,
  Download,
  FileText,
  BarChart3,
  Clock,
  Users,
  TrendingUp,
  Filter
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useReportExport, ReportData } from "@/utils/reportExports";
import { AppUser } from "@/types/user";

interface AttendanceReportsProps {
  user: AppUser;
}

interface AttendanceRecord {
  employee: string;
  department: string;
  totalHours: number;
  workingDays: number;
  lateCount: number;
  absentCount: number;
  overtimeHours: number;
  averageHours: number;
}

export const AttendanceReports = ({ user }: AttendanceReportsProps) => {
  const { toast } = useToast();
  const { exportReport } = useReportExport();
  
  const [reportType, setReportType] = useState("summary");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [dateRange, setDateRange] = useState({
    start: "2024-01-01",
    end: "2024-01-31"
  });

  // Mock report data
  const reportData: AttendanceRecord[] = [
    {
      employee: "John Doe",
      department: "Engineering",
      totalHours: 168,
      workingDays: 21,
      lateCount: 2,
      absentCount: 0,
      overtimeHours: 8,
      averageHours: 8.0
    },
    {
      employee: "Jane Smith",
      department: "Engineering",
      totalHours: 160,
      workingDays: 20,
      lateCount: 1,
      absentCount: 1,
      overtimeHours: 0,
      averageHours: 8.0
    },
    {
      employee: "Mike Chen",
      department: "Sales",
      totalHours: 172,
      workingDays: 21,
      lateCount: 0,
      absentCount: 0,
      overtimeHours: 12,
      averageHours: 8.2
    },
    {
      employee: "Sarah Wilson",
      department: "Marketing",
      totalHours: 156,
      workingDays: 19,
      lateCount: 3,
      absentCount: 2,
      overtimeHours: 0,
      averageHours: 8.2
    }
  ];

  const departments = ["All Departments", "Engineering", "Sales", "Marketing", "Customer Support", "HR"];
  const reportTypes = [
    { value: "summary", label: "Attendance Summary" },
    { value: "detailed", label: "Detailed Report" },
    { value: "overtime", label: "Overtime Report" },
    { value: "late", label: "Late Arrivals Report" },
    { value: "department", label: "Department Report" }
  ];

  const getSummaryStats = () => {
    const filteredData = selectedDepartment === "all" 
      ? reportData 
      : reportData.filter(emp => emp.department === selectedDepartment);

    return {
      totalEmployees: filteredData.length,
      totalHours: filteredData.reduce((sum, emp) => sum + emp.totalHours, 0),
      averageHours: filteredData.reduce((sum, emp) => sum + emp.averageHours, 0) / filteredData.length,
      totalLate: filteredData.reduce((sum, emp) => sum + emp.lateCount, 0),
      totalAbsent: filteredData.reduce((sum, emp) => sum + emp.absentCount, 0),
      totalOvertime: filteredData.reduce((sum, emp) => sum + emp.overtimeHours, 0)
    };
  };

  const stats = getSummaryStats();

  const generateAttendanceReportData = (): ReportData => {
    const filteredData = selectedDepartment === "all" 
      ? reportData 
      : reportData.filter(emp => emp.department === selectedDepartment);
    
    const reportTypeLabel = reportTypes.find(t => t.value === reportType)?.label || reportType;
    
    return {
      title: `${reportTypeLabel} - ${dateRange.start} to ${dateRange.end}`,
      headers: ["Employee", "Department", "Total Hours", "Working Days", "Late Count", "Absent Days", "Overtime Hours", "Average Hours"],
      data: filteredData.map(emp => [
        emp.employee,
        emp.department,
        emp.totalHours,
        emp.workingDays,
        emp.lateCount,
        emp.absentCount,
        emp.overtimeHours,
        emp.averageHours.toFixed(1)
      ]),
      summary: {
        "Report Type": reportTypeLabel,
        "Date Range": `${dateRange.start} to ${dateRange.end}`,
        "Total Employees": filteredData.length,
        "Total Hours Worked": filteredData.reduce((sum, emp) => sum + emp.totalHours, 0),
        "Total Late Arrivals": filteredData.reduce((sum, emp) => sum + emp.lateCount, 0),
        "Total Absent Days": filteredData.reduce((sum, emp) => sum + emp.absentCount, 0),
        "Total Overtime Hours": filteredData.reduce((sum, emp) => sum + emp.overtimeHours, 0),
        "Department Filter": selectedDepartment === "all" ? "All Departments" : selectedDepartment
      }
    };
  };

  const generateReport = () => {
    toast({
      title: "Report Generated",
      description: `${reportTypes.find(t => t.value === reportType)?.label} has been generated successfully.`
    });
  };

  const handleExportReport = (format: 'pdf' | 'csv' | 'excel') => {
    const attendanceReportData = generateAttendanceReportData();
    exportReport(attendanceReportData, format);
  };

  const getStatusBadge = (value: number, type: string) => {
    if (type === 'late' || type === 'absent') {
      if (value === 0) return <Badge variant="default" className="bg-green-500">Excellent</Badge>;
      if (value <= 2) return <Badge variant="outline" className="border-yellow-500 text-yellow-600">Good</Badge>;
      return <Badge variant="destructive">Needs Attention</Badge>;
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Attendance Reports</h2>
        <p className="text-gray-600 dark:text-gray-400">Generate and analyze attendance reports</p>
      </div>

      {/* Report Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Report Filters</span>
          </CardTitle>
          <CardDescription>Configure report parameters and date range</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="reportType">Report Type</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  {reportTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.slice(1).map((dept) => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
              />
            </div>
          </div>

          <div className="flex space-x-3 mt-4">
            <Button onClick={generateReport} className="bg-blue-600 hover:bg-blue-700">
              <BarChart3 className="w-4 h-4 mr-2" />
              Generate Report
            </Button>
            <Button variant="outline" onClick={() => handleExportReport('pdf')}>
              <Download className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
            <Button variant="outline" onClick={() => handleExportReport('csv')}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button variant="outline" onClick={() => handleExportReport('excel')}>
              <Download className="w-4 h-4 mr-2" />
              Export Excel
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total Employees
            </CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.totalEmployees}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              In selected period
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total Hours
            </CardTitle>
            <Clock className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.totalHours}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Avg: {stats.averageHours.toFixed(1)} hrs/day
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Overtime Hours
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.totalOvertime}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Extra hours worked
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Report Data */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <span>Attendance Report Data</span>
              </CardTitle>
              <CardDescription>
                {reportTypes.find(t => t.value === reportType)?.label} for {dateRange.start} to {dateRange.end}
              </CardDescription>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" onClick={() => handleExportReport('pdf')}>
                <Download className="w-4 h-4 mr-2" />
                PDF
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleExportReport('csv')}>
                <Download className="w-4 h-4 mr-2" />
                CSV
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleExportReport('excel')}>
                <Download className="w-4 h-4 mr-2" />
                Excel
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-semibold text-gray-900 dark:text-gray-100">Employee</th>
                  <th className="text-left p-3 font-semibold text-gray-900 dark:text-gray-100">Department</th>
                  <th className="text-right p-3 font-semibold text-gray-900 dark:text-gray-100">Total Hours</th>
                  <th className="text-right p-3 font-semibold text-gray-900 dark:text-gray-100">Working Days</th>
                  <th className="text-right p-3 font-semibold text-gray-900 dark:text-gray-100">Late Count</th>
                  <th className="text-right p-3 font-semibold text-gray-900 dark:text-gray-100">Absent Days</th>
                  <th className="text-right p-3 font-semibold text-gray-900 dark:text-gray-100">Overtime</th>
                  <th className="text-right p-3 font-semibold text-gray-900 dark:text-gray-100">Status</th>
                </tr>
              </thead>
              <tbody>
                {reportData
                  .filter(emp => selectedDepartment === "all" || emp.department === selectedDepartment)
                  .map((employee, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="p-3 text-gray-900 dark:text-gray-100">{employee.employee}</td>
                      <td className="p-3 text-gray-600 dark:text-gray-400">{employee.department}</td>
                      <td className="p-3 text-right text-gray-900 dark:text-gray-100">{employee.totalHours}h</td>
                      <td className="p-3 text-right text-gray-900 dark:text-gray-100">{employee.workingDays}</td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <span className="text-gray-900 dark:text-gray-100">{employee.lateCount}</span>
                          {getStatusBadge(employee.lateCount, 'late')}
                        </div>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <span className="text-gray-900 dark:text-gray-100">{employee.absentCount}</span>
                          {getStatusBadge(employee.absentCount, 'absent')}
                        </div>
                      </td>
                      <td className="p-3 text-right text-gray-900 dark:text-gray-100">{employee.overtimeHours}h</td>
                      <td className="p-3 text-right">
                        <Badge variant={employee.averageHours >= 8 ? "default" : "outline"}>
                          {employee.averageHours >= 8 ? "Good" : "Below Target"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Generate commonly used reports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-16" onClick={() => {
              setReportType("overtime"); 
              generateReport();
            }}>
              <div className="text-center">
                <TrendingUp className="w-6 h-6 mx-auto mb-1" />
                <div>Overtime Report</div>
              </div>
            </Button>
            <Button variant="outline" className="h-16" onClick={() => {
              setReportType("late");
              generateReport();
            }}>
              <div className="text-center">
                <Clock className="w-6 h-6 mx-auto mb-1" />
                <div>Late Arrivals</div>
              </div>
            </Button>
            <Button variant="outline" className="h-16" onClick={() => {
              setReportType("department");
              generateReport();
            }}>
              <div className="text-center">
                <Users className="w-6 h-6 mx-auto mb-1" />
                <div>Department Summary</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
