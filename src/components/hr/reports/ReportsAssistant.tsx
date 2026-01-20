import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CustomReportBuilder } from './CustomReportBuilder';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  FileText,
  Download,
  Calendar as CalendarIcon,
  Users,
  Clock,
  DollarSign,
  TrendingUp,
  FileSpreadsheet,
  FileCheck,
  Sparkles,
  Filter,
  BarChart3,
} from 'lucide-react';
import { format } from 'date-fns';
import { useCompanyContext } from '@/hooks/useUnifiedCompany';
import { cn } from '@/lib/utils';
import { 
  generateAttendanceReport, 
  generateLeaveReport, 
  generatePayrollReport, 
  generateEmployeeReport 
} from '@/services/report-generation-service';
import { useToast } from '@/hooks/use-toast';

interface User {
  id: string;
  name: string;
  role: string;
}

interface ReportsAssistantProps {
  user: User;
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: 'attendance' | 'leave' | 'payroll' | 'people' | 'performance';
  icon: any;
  color: string;
  fields: string[];
}

const REPORT_TEMPLATES: ReportTemplate[] = [
  // Attendance Reports
  {
    id: 'attendance-summary',
    name: 'Attendance Summary',
    description: 'Overall attendance statistics and trends',
    category: 'attendance',
    icon: Clock,
    color: 'text-purple-600',
    fields: ['date_range', 'department', 'employee'],
  },
  {
    id: 'daily-attendance',
    name: 'Daily Attendance',
    description: 'Daily clock-in/out records',
    category: 'attendance',
    icon: CalendarIcon,
    color: 'text-indigo-600',
    fields: ['date', 'department', 'status'],
  },
  {
    id: 'late-arrivals',
    name: 'Late Arrivals Report',
    description: 'Track employee punctuality',
    category: 'attendance',
    icon: TrendingUp,
    color: 'text-red-600',
    fields: ['date_range', 'threshold', 'department'],
  },
  {
    id: 'overtime-hours',
    name: 'Overtime Hours',
    description: 'Overtime tracking and compensation',
    category: 'attendance',
    icon: Clock,
    color: 'text-orange-600',
    fields: ['date_range', 'department', 'employee'],
  },

  // Leave Reports
  {
    id: 'leave-balance',
    name: 'Leave Balance Report',
    description: 'Current leave balances by employee',
    category: 'leave',
    icon: FileCheck,
    color: 'text-rose-600',
    fields: ['leave_type', 'department', 'employee'],
  },
  {
    id: 'leave-history',
    name: 'Leave History',
    description: 'All leave requests and approvals',
    category: 'leave',
    icon: FileText,
    color: 'text-pink-600',
    fields: ['date_range', 'status', 'leave_type', 'department'],
  },
  {
    id: 'leave-trends',
    name: 'Leave Trends Analysis',
    description: 'Analyze leave patterns and trends',
    category: 'leave',
    icon: BarChart3,
    color: 'text-fuchsia-600',
    fields: ['date_range', 'leave_type'],
  },

  // Payroll Reports
  {
    id: 'payroll-summary',
    name: 'Payroll Summary',
    description: 'Complete payroll breakdown by month',
    category: 'payroll',
    icon: DollarSign,
    color: 'text-amber-600',
    fields: ['month', 'department', 'employee'],
  },
  {
    id: 'salary-register',
    name: 'Salary Register',
    description: 'Detailed salary register for statutory compliance',
    category: 'payroll',
    icon: FileSpreadsheet,
    color: 'text-yellow-600',
    fields: ['month', 'department'],
  },
  {
    id: 'statutory-deductions',
    name: 'Statutory Deductions',
    description: 'EPF, SOCSO, EIS, PCB breakdown',
    category: 'payroll',
    icon: FileCheck,
    color: 'text-orange-700',
    fields: ['month', 'deduction_type'],
  },
  {
    id: 'payslip-batch',
    name: 'Batch Payslips',
    description: 'Generate payslips for multiple employees',
    category: 'payroll',
    icon: FileText,
    color: 'text-red-700',
    fields: ['month', 'department', 'employee'],
  },

  // People Reports
  {
    id: 'employee-roster',
    name: 'Employee Roster',
    description: 'Complete employee directory',
    category: 'people',
    icon: Users,
    color: 'text-emerald-600',
    fields: ['department', 'status', 'employment_type'],
  },
  {
    id: 'headcount-analysis',
    name: 'Headcount Analysis',
    description: 'Employee count by department/role',
    category: 'people',
    icon: BarChart3,
    color: 'text-teal-600',
    fields: ['group_by', 'status'],
  },
  {
    id: 'new-joiners',
    name: 'New Joiners Report',
    description: 'Employees who joined in selected period',
    category: 'people',
    icon: Users,
    color: 'text-green-600',
    fields: ['date_range', 'department'],
  },

  // Performance Reports
  {
    id: 'performance-overview',
    name: 'Performance Overview',
    description: 'Comprehensive performance metrics',
    category: 'performance',
    icon: TrendingUp,
    color: 'text-blue-600',
    fields: ['date_range', 'metric_type', 'department'],
  },
  {
    id: 'attendance-performance',
    name: 'Attendance Performance',
    description: 'Punctuality and attendance KPIs',
    category: 'performance',
    icon: BarChart3,
    color: 'text-cyan-600',
    fields: ['date_range', 'department', 'employee'],
  },
];

export const ReportsAssistant = ({ user }: ReportsAssistantProps) => {
  const { currentCompany } = useCompanyContext();
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateeTo] = useState<Date | undefined>(undefined);
  const [department, setDepartment] = useState<string>('all');
  const [leaveType, setLeaveType] = useState<string>('all');
  const [status, setStatus] = useState<string>('all');
  const [month, setMonth] = useState<string>(format(new Date(), 'yyyy-MM'));
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel' | 'csv'>('pdf');
  const [isGenerating, setIsGenerating] = useState(false);
  const [openCalendar, setOpenCalendar] = useState<'from' | 'to' | 'single' | null>(null);

  const categories = [
    { id: 'all', name: 'All Reports', icon: FileText, color: 'text-gray-600' },
    { id: 'attendance', name: 'Attendance', icon: Clock, color: 'text-purple-600' },
    { id: 'leave', name: 'Leave', icon: CalendarIcon, color: 'text-rose-600' },
    { id: 'payroll', name: 'Payroll', icon: DollarSign, color: 'text-amber-600' },
    { id: 'people', name: 'People', icon: Users, color: 'text-emerald-600' },
    { id: 'performance', name: 'Performance', icon: TrendingUp, color: 'text-blue-600' },
  ];

  const filteredTemplates = selectedCategory === 'all'
    ? REPORT_TEMPLATES
    : REPORT_TEMPLATES.filter(t => t.category === selectedCategory);

  const handleGenerateReport = async () => {
    if (!selectedTemplate || !currentCompany) {
      toast({
        title: 'Error',
        description: 'Please select a report template and ensure a company is selected',
        variant: 'destructive',
      });
      return;
    }

    setIsGenerating(true);
    
    try {
      let result;

      // Route to appropriate report generator based on category
      switch (selectedTemplate.category) {
        case 'attendance':
          result = await generateAttendanceReport({
            reportType: selectedTemplate.id,
            companyId: currentCompany.id,
            dateFrom,
            dateTo,
            department,
            exportFormat,
          });
          break;

        case 'leave':
          result = await generateLeaveReport({
            reportType: selectedTemplate.id,
            companyId: currentCompany.id,
            dateFrom,
            dateTo,
            department,
            leaveType,
            status,
            exportFormat,
          });
          break;

        case 'payroll':
          result = await generatePayrollReport({
            reportType: selectedTemplate.id,
            companyId: currentCompany.id,
            month,
            department,
            exportFormat,
          });
          break;

        case 'people':
        case 'performance':
          result = await generateEmployeeReport({
            reportType: selectedTemplate.id,
            companyId: currentCompany.id,
            department,
            status,
            exportFormat,
          });
          break;

        default:
          throw new Error('Unsupported report category');
      }

      toast({
        title: 'Report Generated!',
        description: `${selectedTemplate.name} (${result.recordCount} records) downloaded as ${exportFormat.toUpperCase()}`,
      });

    } catch (error: any) {
      console.error('Report generation error:', error);
      toast({
        title: 'Generation Failed',
        description: error.message || 'Failed to generate report. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCustomReportGenerate = (config: any) => {
    console.log('Custom report config:', config);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center space-x-2">
            <Sparkles className="w-8 h-8 text-indigo-600" />
            <span>Reports Assistant</span>
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Generate comprehensive reports from your HR system with ease
          </p>
        </div>
        {currentCompany && (
          <Badge variant="outline" className="text-sm">
            {currentCompany.name}
          </Badge>
        )}
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="templates" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="templates">Report Templates</TabsTrigger>
          <TabsTrigger value="custom">Custom Report Builder</TabsTrigger>
        </TabsList>

        {/* Templates Tab */}
        <TabsContent value="templates">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Panel: Report Templates */}
        <div className="lg:col-span-3 space-y-4">
          {/* Category Filter */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center space-x-2">
                <Filter className="w-5 h-5" />
                <span>Select Report Type</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = selectedCategory === cat.id;
                  return (
                    <Button
                      key={cat.id}
                      variant={isActive ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={cn(
                        'flex items-center space-x-2',
                        !isActive && cat.color
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{cat.name}</span>
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Report Templates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTemplates.map((template) => {
              const Icon = template.icon;
              const isSelected = selectedTemplate?.id === template.id;
              return (
                <Card
                  key={template.id}
                  className={cn(
                    'cursor-pointer transition-all hover:shadow-lg',
                    isSelected && 'ring-2 ring-indigo-500 bg-indigo-50 dark:bg-indigo-950'
                  )}
                  onClick={() => setSelectedTemplate(template)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <Icon className={cn('w-5 h-5', template.color)} />
                        <CardTitle className="text-base">{template.name}</CardTitle>
                      </div>
                      {isSelected && (
                        <Badge className="bg-indigo-600">Selected</Badge>
                      )}
                    </div>
                    <CardDescription className="text-sm">
                      {template.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>

          {filteredTemplates.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600 dark:text-gray-400">
                  No reports found in this category
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Panel: Report Configuration */}
        <div className="space-y-4">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Download className="w-5 h-5" />
                <span>Generate Report</span>
              </CardTitle>
              <CardDescription>
                {selectedTemplate 
                  ? `Configure and generate: ${selectedTemplate.name}`
                  : 'Select a report template to begin'
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedTemplate ? (
                <>
                  {/* Date Range */}
                  {selectedTemplate.fields.includes('date_range') && (
                    <div className="space-y-2">
                      <Label>Date Range</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <Popover open={openCalendar === 'from'} onOpenChange={(open) => setOpenCalendar(open ? 'from' : null)}>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className="justify-start text-left text-xs">
                              <CalendarIcon className="mr-1 h-3 w-3" />
                              {dateFrom ? format(dateFrom, 'MMM dd') : 'From'}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 z-50" align="start" side="bottom" sideOffset={5}>
                            <Calendar
                              mode="single"
                              selected={dateFrom}
                              onSelect={(date) => {
                                setDateFrom(date);
                                setOpenCalendar(null);
                              }}
                            />
                          </PopoverContent>
                        </Popover>

                        <Popover open={openCalendar === 'to'} onOpenChange={(open) => setOpenCalendar(open ? 'to' : null)}>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className="justify-start text-left text-xs">
                              <CalendarIcon className="mr-1 h-3 w-3" />
                              {dateTo ? format(dateTo, 'MMM dd') : 'To'}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 z-50" align="start" side="bottom" sideOffset={5}>
                            <Calendar
                              mode="single"
                              selected={dateTo}
                              onSelect={(date) => {
                                setDateeTo(date);
                                setOpenCalendar(null);
                              }}
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                  )}

                  {/* Single Date */}
                  {selectedTemplate.fields.includes('date') && (
                    <div className="space-y-2">
                      <Label>Report Date</Label>
                      <Popover open={openCalendar === 'single'} onOpenChange={(open) => setOpenCalendar(open ? 'single' : null)}>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {dateFrom ? format(dateFrom, 'PPP') : 'Select date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 z-50" align="start" side="bottom" sideOffset={5}>
                          <Calendar
                            mode="single"
                            selected={dateFrom}
                            onSelect={(date) => {
                              setDateFrom(date);
                              setOpenCalendar(null);
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  )}

                  {/* Month Selection */}
                  {selectedTemplate.fields.includes('month') && (
                    <div className="space-y-2">
                      <Label>Select Month</Label>
                      <Select value={month} onValueChange={setMonth}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select month" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="2025-01">January 2025</SelectItem>
                          <SelectItem value="2025-02">February 2025</SelectItem>
                          <SelectItem value="2025-03">March 2025</SelectItem>
                          <SelectItem value="2025-04">April 2025</SelectItem>
                          <SelectItem value="2025-05">May 2025</SelectItem>
                          <SelectItem value="2025-06">June 2025</SelectItem>
                          <SelectItem value="2025-07">July 2025</SelectItem>
                          <SelectItem value="2025-08">August 2025</SelectItem>
                          <SelectItem value="2025-09">September 2025</SelectItem>
                          <SelectItem value="2025-10">October 2025</SelectItem>
                          <SelectItem value="2025-11">November 2025</SelectItem>
                          <SelectItem value="2025-12">December 2025</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Department Filter */}
                  {selectedTemplate.fields.includes('department') && (
                    <div className="space-y-2">
                      <Label>Department</Label>
                      <Select value={department} onValueChange={setDepartment}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Departments</SelectItem>
                          <SelectItem value="engineering">Engineering</SelectItem>
                          <SelectItem value="hr">Human Resources</SelectItem>
                          <SelectItem value="sales">Sales</SelectItem>
                          <SelectItem value="marketing">Marketing</SelectItem>
                          <SelectItem value="finance">Finance</SelectItem>
                          <SelectItem value="operations">Operations</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Employee Filter */}
                  {selectedTemplate.fields.includes('employee') && (
                    <div className="space-y-2">
                      <Label>Employee</Label>
                      <Select defaultValue="all">
                        <SelectTrigger>
                          <SelectValue placeholder="Select employee" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Employees</SelectItem>
                          <SelectItem value="emp1">John Employee</SelectItem>
                          <SelectItem value="emp2">Jane Doe</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Status Filter */}
                  {selectedTemplate.fields.includes('status') && (
                    <div className="space-y-2">
                      <Label>Status</Label>
                      <Select value={status} onValueChange={setStatus}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Status</SelectItem>
                          <SelectItem value="approved">Approved</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Leave Type */}
                  {selectedTemplate.fields.includes('leave_type') && (
                    <div className="space-y-2">
                      <Label>Leave Type</Label>
                      <Select value={leaveType} onValueChange={setLeaveType}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select leave type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Leave Types</SelectItem>
                          <SelectItem value="annual">Annual Leave</SelectItem>
                          <SelectItem value="medical">Medical Leave</SelectItem>
                          <SelectItem value="emergency">Emergency Leave</SelectItem>
                          <SelectItem value="unpaid">Unpaid Leave</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Export Format */}
                  <div className="space-y-2">
                    <Label>Export Format</Label>
                    <Select value={exportFormat} onValueChange={(val: any) => setExportFormat(val)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pdf">
                          <div className="flex items-center space-x-2">
                            <FileText className="w-4 h-4 text-red-600" />
                            <span>PDF Document</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="excel">
                          <div className="flex items-center space-x-2">
                            <FileSpreadsheet className="w-4 h-4 text-green-600" />
                            <span>Excel Spreadsheet</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="csv">
                          <div className="flex items-center space-x-2">
                            <FileText className="w-4 h-4 text-blue-600" />
                            <span>CSV File</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Generate Button */}
                  <Button
                    onClick={handleGenerateReport}
                    disabled={isGenerating}
                    className="w-full bg-indigo-600 hover:bg-indigo-700"
                  >
                    {isGenerating ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 mr-2" />
                        Generate Report
                      </>
                    )}
                  </Button>

                  {/* Quick Date Filters */}
                  {(selectedTemplate.fields.includes('date_range') || selectedTemplate.fields.includes('date')) && (
                    <div className="space-y-2">
                      <Label className="text-xs text-gray-600">Quick Filters</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" className="text-xs" onClick={() => {
                          const today = new Date();
                          setDateFrom(today);
                          setDateeTo(today);
                        }}>
                          Today
                        </Button>
                        <Button variant="outline" size="sm" className="text-xs" onClick={() => {
                          const today = new Date();
                          const weekAgo = new Date();
                          weekAgo.setDate(today.getDate() - 7);
                          setDateFrom(weekAgo);
                          setDateeTo(today);
                        }}>
                          Last 7 Days
                        </Button>
                        <Button variant="outline" size="sm" className="text-xs" onClick={() => {
                          const today = new Date();
                          const monthAgo = new Date();
                          monthAgo.setDate(today.getDate() - 30);
                          setDateFrom(monthAgo);
                          setDateeTo(today);
                        }}>
                          Last 30 Days
                        </Button>
                        <Button variant="outline" size="sm" className="text-xs" onClick={() => {
                          const today = new Date();
                          const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
                          setDateFrom(firstDay);
                          setDateeTo(today);
                        }}>
                          This Month
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Report Preview Info */}
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 space-y-1 text-xs">
                    <p className="font-semibold text-blue-900 dark:text-blue-100">Report Summary:</p>
                    <ul className="space-y-0.5 text-blue-700 dark:text-blue-300">
                      <li>• <span className="font-medium">{selectedTemplate.name}</span></li>
                      <li>• Category: <span className="capitalize">{selectedTemplate.category}</span></li>
                      {dateFrom && <li>• From: {format(dateFrom, 'MMM dd, yyyy')}</li>}
                      {dateTo && <li>• To: {format(dateTo, 'MMM dd, yyyy')}</li>}
                      {department !== 'all' && <li>• Dept: <span className="capitalize">{department}</span></li>}
                      <li>• Format: <span className="uppercase">{exportFormat}</span></li>
                    </ul>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Sparkles className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium mb-2">No Report Selected</p>
                  <p className="text-sm">
                    Choose a report template from the left to begin
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

        </div>
          </div>
        </TabsContent>

        {/* Custom Report Builder Tab */}
        <TabsContent value="custom">
          <CustomReportBuilder onGenerateReport={handleCustomReportGenerate} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

