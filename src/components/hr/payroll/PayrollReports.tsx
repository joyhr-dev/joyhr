
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useReportExport, ReportData } from "@/utils/reportExports";
import { AppUser } from "@/types/user";
import { 
  Download, 
  Calendar, 
  FileText,
  BarChart3,
  Users,
  Calculator,
  TrendingUp,
  Filter
} from "lucide-react";

interface PayrollReportsProps {
  user: AppUser;
}

export const PayrollReports = ({ user }: PayrollReportsProps) => {
  const [selectedYear, setSelectedYear] = useState("2024");
  const [selectedMonth, setSelectedMonth] = useState("12");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const { toast } = useToast();
  const { exportReport } = useReportExport();

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
  const months = [
    { value: "1", label: "January" },
    { value: "2", label: "February" },
    { value: "3", label: "March" },
    { value: "4", label: "April" },
    { value: "5", label: "May" },
    { value: "6", label: "June" },
    { value: "7", label: "July" },
    { value: "8", label: "August" },
    { value: "9", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" }
  ];

  const departments = [
    { value: "all", label: "All Departments" },
    { value: "engineering", label: "Engineering" },
    { value: "sales", label: "Sales" },
    { value: "marketing", label: "Marketing" },
    { value: "hr", label: "Human Resources" },
    { value: "finance", label: "Finance" }
  ];

  // Mock payroll data
  const payrollData = [
    { employee: "John Doe", department: "Engineering", basicSalary: 8500, allowances: 1200, mtd: 850, netSalary: 8850 },
    { employee: "Jane Smith", department: "Engineering", basicSalary: 7800, allowances: 1000, mtd: 720, netSalary: 8080 },
    { employee: "Mike Chen", department: "Sales", basicSalary: 6500, allowances: 2000, mtd: 450, netSalary: 8050 },
    { employee: "Sarah Wilson", department: "Marketing", basicSalary: 5500, allowances: 800, mtd: 280, netSalary: 6020 },
    { employee: "Ahmed Rahman", department: "HR", basicSalary: 6800, allowances: 900, mtd: 520, netSalary: 7180 },
  ];

  const generatePayrollReportData = (): ReportData => {
    const filteredData = selectedDepartment === "all" 
      ? payrollData 
      : payrollData.filter(emp => emp.department.toLowerCase() === selectedDepartment);

    const selectedMonthName = months.find(m => m.value === selectedMonth)?.label || selectedMonth;
    
    return {
      title: `Payroll Report - ${selectedMonthName} ${selectedYear}`,
      headers: ["Employee", "Department", "Basic Salary (RM)", "Allowances (RM)", "MTD/PCB (RM)", "Net Salary (RM)"],
      data: filteredData.map(emp => [
        emp.employee,
        emp.department,
        emp.basicSalary.toFixed(2),
        emp.allowances.toFixed(2),
        emp.mtd.toFixed(2),
        emp.netSalary.toFixed(2)
      ]),
      summary: {
        "Total Employees": filteredData.length,
        "Total Basic Salary": `RM ${filteredData.reduce((sum, emp) => sum + emp.basicSalary, 0).toFixed(2)}`,
        "Total Allowances": `RM ${filteredData.reduce((sum, emp) => sum + emp.allowances, 0).toFixed(2)}`,
        "Total MTD/PCB": `RM ${filteredData.reduce((sum, emp) => sum + emp.mtd, 0).toFixed(2)}`,
        "Total Net Payroll": `RM ${filteredData.reduce((sum, emp) => sum + emp.netSalary, 0).toFixed(2)}`,
        "Department Filter": selectedDepartment === "all" ? "All Departments" : departments.find(d => d.value === selectedDepartment)?.label || selectedDepartment
      }
    };
  };

  const handleGenerateReport = () => {
    toast({
      title: "Report Generated",
      description: `Payroll report for ${months.find(m => m.value === selectedMonth)?.label} ${selectedYear} has been generated successfully.`,
    });
  };

  const handleExportReport = (format: 'pdf' | 'csv' | 'excel') => {
    const reportData = generatePayrollReportData();
    exportReport(reportData, format);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Payroll Reports</h2>
          <p className="text-gray-600">Generate and view payroll reports and analytics</p>
        </div>
        <Badge variant="outline" className="flex items-center space-x-1">
          <FileText className="w-4 h-4" />
          <span>Reports</span>
        </Badge>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Filter className="w-5 h-5" />
                <span>Report Filters</span>
              </CardTitle>
              <CardDescription>Select parameters for your reports</CardDescription>
            </div>
            <Button onClick={handleGenerateReport}>
              <BarChart3 className="w-4 h-4 mr-2" />
              Generate Report
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Month</label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept.value} value={dept.value}>
                      {dept.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end space-x-2">
              <Button variant="outline" onClick={() => handleExportReport('pdf')} className="flex-1">
                <Download className="w-4 h-4 mr-2" />
                PDF
              </Button>
              <Button variant="outline" onClick={() => handleExportReport('csv')} className="flex-1">
                <Download className="w-4 h-4 mr-2" />
                CSV
              </Button>
              <Button variant="outline" onClick={() => handleExportReport('excel')} className="flex-1">
                <Download className="w-4 h-4 mr-2" />
                Excel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Tabs */}
      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="detailed">Detailed</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Payroll</CardTitle>
                <Calculator className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">RM {payrollData.reduce((sum, emp) => sum + emp.netSalary, 0).toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  {months.find(m => m.value === selectedMonth)?.label} {selectedYear}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Employees Paid</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{payrollData.length}</div>
                <p className="text-xs text-muted-foreground">
                  Active employees
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Salary</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">RM {(payrollData.reduce((sum, emp) => sum + emp.netSalary, 0) / payrollData.length).toFixed(0)}</div>
                <p className="text-xs text-muted-foreground">
                  Per employee
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="mt-6 space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Payroll Breakdown</CardTitle>
                    <CardDescription>Detailed employee payroll information</CardDescription>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" onClick={() => handleExportReport('pdf')}>
                      <Download className="w-4 h-4 mr-2" />
                      Export PDF
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleExportReport('csv')}>
                      <Download className="w-4 h-4 mr-2" />
                      Export CSV
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleExportReport('excel')}>
                      <Download className="w-4 h-4 mr-2" />
                      Export Excel
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-3 font-semibold">Employee</th>
                        <th className="text-left p-3 font-semibold">Department</th>
                        <th className="text-right p-3 font-semibold">Basic Salary</th>
                        <th className="text-right p-3 font-semibold">Allowances</th>
                        <th className="text-right p-3 font-semibold">MTD/PCB</th>
                        <th className="text-right p-3 font-semibold">Net Salary</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payrollData
                        .filter(emp => selectedDepartment === "all" || emp.department.toLowerCase() === selectedDepartment)
                        .map((employee, index) => (
                          <tr key={index} className="border-b hover:bg-gray-50">
                            <td className="p-3">{employee.employee}</td>
                            <td className="p-3">{employee.department}</td>
                            <td className="p-3 text-right">RM {employee.basicSalary.toFixed(2)}</td>
                            <td className="p-3 text-right">RM {employee.allowances.toFixed(2)}</td>
                            <td className="p-3 text-right">RM {employee.mtd.toFixed(2)}</td>
                            <td className="p-3 text-right font-semibold">RM {employee.netSalary.toFixed(2)}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="detailed" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Detailed Employee Report</CardTitle>
                  <CardDescription>Individual employee payroll details with comprehensive breakdown</CardDescription>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={() => handleExportReport('pdf')}>
                    <Download className="w-4 h-4 mr-2" />
                    Export PDF
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleExportReport('csv')}>
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleExportReport('excel')}>
                    <Download className="w-4 h-4 mr-2" />
                    Export Excel
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">Detailed payroll breakdown is available for export in PDF, CSV, or Excel format.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Payroll Analytics</CardTitle>
                  <CardDescription>Trends and insights from payroll data</CardDescription>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={() => handleExportReport('pdf')}>
                    <Download className="w-4 h-4 mr-2" />
                    Export PDF
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleExportReport('csv')}>
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">Analytics dashboard with trends and insights is available for export.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Compliance Reports</CardTitle>
                  <CardDescription>Statutory and regulatory compliance documentation</CardDescription>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={() => handleExportReport('pdf')}>
                    <Download className="w-4 h-4 mr-2" />
                    Export PDF
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleExportReport('excel')}>
                    <Download className="w-4 h-4 mr-2" />
                    Export Excel
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">Compliance reports including EPF, SOCSO, EIS, and tax deductions are ready for export.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
