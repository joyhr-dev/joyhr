import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Download, 
  Calendar, 
  Users, 
  DollarSign, 
  TrendingUp,
  BarChart3,
  PieChart,
  Download as DownloadIcon
} from 'lucide-react';

interface ReportingSystemProps {
  employees: any[];
  ytdData: any[];
  bikData: any[];
  familyData: any[];
}

export const ReportingSystem: React.FC<ReportingSystemProps> = ({
  employees,
  ytdData,
  bikData,
  familyData
}) => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('all');
  const [reportType, setReportType] = useState<string>('summary');

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);
  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  const generateSummaryReport = () => {
    const filteredEmployees = selectedEmployee === 'all' 
      ? employees 
      : employees.filter(emp => emp.id === selectedEmployee);

    return filteredEmployees.map(employee => {
      const employeeYtd = ytdData.find(ytd => ytd.employee_id === employee.id && ytd.year === selectedYear);
      const employeeBik = bikData.find(bik => bik.employee_id === employee.id && bik.year === selectedYear);
      const employeeFamily = familyData.find(fam => fam.employee_id === employee.id);

      return {
        employee_id: employee.id,
        employee_name: employee.full_name,
        department: employee.department || 'N/A',
        basic_salary: employee.basic_salary || 0,
        ytd_income: employeeYtd?.ytd_income?.reduce((sum: number, entry: any) => sum + entry.amount, 0) || 0,
        ytd_epf: employeeYtd?.ytd_epf?.reduce((sum: number, entry: any) => sum + entry.amount, 0) || 0,
        ytd_mtd: employeeYtd?.ytd_mtd?.reduce((sum: number, entry: any) => sum + entry.amount, 0) || 0,
        ytd_zakat: employeeYtd?.ytd_zakat?.reduce((sum: number, entry: any) => sum + entry.amount, 0) || 0,
        ytd_levy: employeeYtd?.ytd_levy?.reduce((sum: number, entry: any) => sum + entry.amount, 0) || 0,
        ytd_socso: employeeYtd?.ytd_socso?.reduce((sum: number, entry: any) => sum + entry.amount, 0) || 0,
        current_month_bik: employeeBik?.total_amount || 0,
        is_married: employeeFamily?.is_married || false,
        children_count: (employeeFamily?.children_u18 || 0) + (employeeFamily?.children_studying_8k || 0) + 
                       (employeeFamily?.disabled_children || 0) + (employeeFamily?.disabled_children_studying || 0)
      };
    });
  };

  const generateYTDMonthlyReport = () => {
    const filteredEmployees = selectedEmployee === 'all' 
      ? employees 
      : employees.filter(emp => emp.id === selectedEmployee);

    return filteredEmployees.map(employee => {
      const employeeYtd = ytdData.find(ytd => ytd.employee_id === employee.id && ytd.year === selectedYear);
      
      const monthlyData = months.map(month => {
        const monthIncome = employeeYtd?.ytd_income?.find((entry: any) => entry.month === month.value)?.amount || 0;
        const monthEpf = employeeYtd?.ytd_epf?.find((entry: any) => entry.month === month.value)?.amount || 0;
        const monthMtd = employeeYtd?.ytd_mtd?.find((entry: any) => entry.month === month.value)?.amount || 0;
        const monthZakat = employeeYtd?.ytd_zakat?.find((entry: any) => entry.month === month.value)?.amount || 0;
        const monthLevy = employeeYtd?.ytd_levy?.find((entry: any) => entry.month === month.value)?.amount || 0;
        const monthSocso = employeeYtd?.ytd_socso?.find((entry: any) => entry.month === month.value)?.amount || 0;

        return {
          month: month.label,
          income: monthIncome,
          epf: monthEpf,
          mtd: monthMtd,
          zakat: monthZakat,
          levy: monthLevy,
          socso: monthSocso
        };
      });

      return {
        employee_id: employee.id,
        employee_name: employee.full_name,
        department: employee.department || 'N/A',
        monthly_data: monthlyData
      };
    });
  };

  const generateFamilyReport = () => {
    const filteredEmployees = selectedEmployee === 'all' 
      ? employees 
      : employees.filter(emp => emp.id === selectedEmployee);

    return filteredEmployees.map(employee => {
      const employeeFamily = familyData.find(fam => fam.employee_id === employee.id);
      
      return {
        employee_id: employee.id,
        employee_name: employee.full_name,
        department: employee.department || 'N/A',
        is_married: employeeFamily?.is_married || false,
        spouse_is_working: employeeFamily?.spouse_is_working || false,
        children_u18: employeeFamily?.children_u18 || 0,
        children_studying_8k: employeeFamily?.children_studying_8k || 0,
        disabled_children: employeeFamily?.disabled_children || 0,
        disabled_children_studying: employeeFamily?.disabled_children_studying || 0,
        total_children: (employeeFamily?.children_u18 || 0) + (employeeFamily?.children_studying_8k || 0) + 
                       (employeeFamily?.disabled_children || 0) + (employeeFamily?.disabled_children_studying || 0)
      };
    });
  };

  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => JSON.stringify(row[header])).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${selectedYear}_${selectedMonth}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getCurrentReportData = () => {
    switch (reportType) {
      case 'summary':
        return generateSummaryReport();
      case 'ytd-monthly':
        return generateYTDMonthlyReport();
      case 'family':
        return generateFamilyReport();
      default:
        return [];
    }
  };

  const currentReportData = getCurrentReportData();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Comprehensive Reporting System
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Generate detailed reports on YTD tracking, employee data, and MTD calculations
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Year</Label>
              <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map(year => (
                    <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Month</Label>
              <Select value={selectedMonth.toString()} onValueChange={(value) => setSelectedMonth(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map(month => (
                    <SelectItem key={month.value} value={month.value.toString()}>{month.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Employee</Label>
              <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Employees</SelectItem>
                  {employees.map(emp => (
                    <SelectItem key={emp.id} value={emp.id}>{emp.full_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Report Type</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="summary">Summary Report</SelectItem>
                  <SelectItem value="ytd-monthly">YTD Monthly Report</SelectItem>
                  <SelectItem value="family">Family Information Report</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="summary" onClick={() => setReportType('summary')}>
            <BarChart3 className="h-4 w-4 mr-2" />
            Summary Report
          </TabsTrigger>
          <TabsTrigger value="ytd-monthly" onClick={() => setReportType('ytd-monthly')}>
            <TrendingUp className="h-4 w-4 mr-2" />
            YTD Monthly Report
          </TabsTrigger>
          <TabsTrigger value="family" onClick={() => setReportType('family')}>
            <Users className="h-4 w-4 mr-2" />
            Family Information Report
          </TabsTrigger>
        </TabsList>

        {/* Summary Report Tab */}
        <TabsContent value="summary">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Summary Report - {selectedYear}</CardTitle>
                <Button onClick={() => exportToCSV(currentReportData, 'summary_report')}>
                  <DownloadIcon className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Basic Salary</TableHead>
                      <TableHead>YTD Income</TableHead>
                      <TableHead>YTD EPF</TableHead>
                      <TableHead>YTD MTD</TableHead>
                      <TableHead>YTD Zakat</TableHead>
                      <TableHead>YTD Levy</TableHead>
                      <TableHead>YTD SOCSO</TableHead>
                      <TableHead>Current Month BIK</TableHead>
                      <TableHead>Family Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentReportData.map((row: any) => (
                      <TableRow key={row.employee_id}>
                        <TableCell className="font-medium">{row.employee_name}</TableCell>
                        <TableCell>{row.department}</TableCell>
                        <TableCell>RM {row.basic_salary.toLocaleString()}</TableCell>
                        <TableCell>RM {row.ytd_income.toLocaleString()}</TableCell>
                        <TableCell>RM {row.ytd_epf.toLocaleString()}</TableCell>
                        <TableCell>RM {row.ytd_mtd.toLocaleString()}</TableCell>
                        <TableCell>RM {row.ytd_zakat.toLocaleString()}</TableCell>
                        <TableCell>RM {row.ytd_levy.toLocaleString()}</TableCell>
                        <TableCell>RM {row.ytd_socso.toLocaleString()}</TableCell>
                        <TableCell>RM {row.current_month_bik.toLocaleString()}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <Badge variant={row.is_married ? "default" : "secondary"}>
                              {row.is_married ? "Married" : "Single"}
                            </Badge>
                            {row.children_count > 0 && (
                              <Badge variant="outline">{row.children_count} Children</Badge>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* YTD Monthly Report Tab */}
        <TabsContent value="ytd-monthly">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>YTD Monthly Report - {selectedYear}</CardTitle>
                <Button onClick={() => exportToCSV(currentReportData, 'ytd_monthly_report')}>
                  <DownloadIcon className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {currentReportData.map((employee: any) => (
                <div key={employee.employee_id} className="mb-8">
                  <h3 className="text-lg font-semibold mb-4">{employee.employee_name} - {employee.department}</h3>
                  <div className="rounded-md border overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Month</TableHead>
                          <TableHead>Income</TableHead>
                          <TableHead>EPF</TableHead>
                          <TableHead>MTD</TableHead>
                          <TableHead>Zakat</TableHead>
                          <TableHead>Levy</TableHead>
                          <TableHead>SOCSO</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {employee.monthly_data.map((month: any, index: number) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{month.month}</TableCell>
                            <TableCell>RM {month.income.toLocaleString()}</TableCell>
                            <TableCell>RM {month.epf.toLocaleString()}</TableCell>
                            <TableCell>RM {month.mtd.toLocaleString()}</TableCell>
                            <TableCell>RM {month.zakat.toLocaleString()}</TableCell>
                            <TableCell>RM {month.levy.toLocaleString()}</TableCell>
                            <TableCell>RM {month.socso.toLocaleString()}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Family Information Report Tab */}
        <TabsContent value="family">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Family Information Report - {selectedYear}</CardTitle>
                <Button onClick={() => exportToCSV(currentReportData, 'family_info_report')}>
                  <DownloadIcon className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Marital Status</TableHead>
                      <TableHead>Spouse Working</TableHead>
                      <TableHead>Children U18</TableHead>
                      <TableHead>Children Studying (RM8K)</TableHead>
                      <TableHead>Disabled Children</TableHead>
                      <TableHead>Disabled Children Studying</TableHead>
                      <TableHead>Total Children</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentReportData.map((row: any) => (
                      <TableRow key={row.employee_id}>
                        <TableCell className="font-medium">{row.employee_name}</TableCell>
                        <TableCell>{row.department}</TableCell>
                        <TableCell>
                          <Badge variant={row.is_married ? "default" : "secondary"}>
                            {row.is_married ? "Married" : "Single"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={row.spouse_is_working ? "default" : "secondary"}>
                            {row.spouse_is_working ? "Yes" : "No"}
                          </Badge>
                        </TableCell>
                        <TableCell>{row.children_u18}</TableCell>
                        <TableCell>{row.children_studying_8k}</TableCell>
                        <TableCell>{row.disabled_children}</TableCell>
                        <TableCell>{row.disabled_children_studying}</TableCell>
                        <TableCell className="font-semibold">{row.total_children}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
