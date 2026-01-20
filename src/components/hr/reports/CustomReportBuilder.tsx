import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Download,
  Plus,
  Trash2,
  Save,
  Play,
  Settings,
  Database,
  Filter as FilterIcon,
  Columns3,
  SortAsc,
  FileText,
  FileSpreadsheet,
} from 'lucide-react';
import { useCompanyContext } from '@/hooks/useUnifiedCompany';

interface CustomReportBuilderProps {
  onGenerateReport: (config: ReportConfig) => void;
}

interface ReportConfig {
  name: string;
  dataSource: string;
  selectedFields: string[];
  filters: Filter[];
  groupBy: string[];
  sortBy: { field: string; order: 'asc' | 'desc' }[];
  exportFormat: 'pdf' | 'excel' | 'csv';
}

interface Filter {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface DataSource {
  id: string;
  name: string;
  description: string;
  icon: any;
  availableFields: Field[];
}

interface Field {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'boolean';
  category: string;
}

const DATA_SOURCES: DataSource[] = [
  {
    id: 'attendance',
    name: 'Attendance Records',
    description: 'Clock-in/out data, breaks, and work hours',
    icon: Database,
    availableFields: [
      { id: 'employee_name', name: 'Employee Name', type: 'text', category: 'Employee' },
      { id: 'department', name: 'Department', type: 'text', category: 'Employee' },
      { id: 'position', name: 'Position', type: 'text', category: 'Employee' },
      { id: 'clock_in_time', name: 'Clock In Time', type: 'date', category: 'Time' },
      { id: 'clock_out_time', name: 'Clock Out Time', type: 'date', category: 'Time' },
      { id: 'break_start', name: 'Break Start', type: 'date', category: 'Time' },
      { id: 'break_end', name: 'Break End', type: 'date', category: 'Time' },
      { id: 'total_hours', name: 'Total Hours Worked', type: 'number', category: 'Calculated' },
      { id: 'overtime_hours', name: 'Overtime Hours', type: 'number', category: 'Calculated' },
      { id: 'activity_type', name: 'Activity Type', type: 'text', category: 'Details' },
      { id: 'location', name: 'Location', type: 'text', category: 'Details' },
      { id: 'status', name: 'Status', type: 'text', category: 'Details' },
    ],
  },
  {
    id: 'leave',
    name: 'Leave Requests',
    description: 'Leave applications, balances, and approvals',
    icon: Database,
    availableFields: [
      { id: 'employee_name', name: 'Employee Name', type: 'text', category: 'Employee' },
      { id: 'department', name: 'Department', type: 'text', category: 'Employee' },
      { id: 'leave_type', name: 'Leave Type', type: 'text', category: 'Leave' },
      { id: 'start_date', name: 'Start Date', type: 'date', category: 'Leave' },
      { id: 'end_date', name: 'End Date', type: 'date', category: 'Leave' },
      { id: 'days_count', name: 'Number of Days', type: 'number', category: 'Leave' },
      { id: 'status', name: 'Status', type: 'text', category: 'Leave' },
      { id: 'approved_by', name: 'Approved By', type: 'text', category: 'Approval' },
      { id: 'approved_date', name: 'Approval Date', type: 'date', category: 'Approval' },
      { id: 'reason', name: 'Reason', type: 'text', category: 'Details' },
      { id: 'balance_before', name: 'Balance Before', type: 'number', category: 'Balance' },
      { id: 'balance_after', name: 'Balance After', type: 'number', category: 'Balance' },
    ],
  },
  {
    id: 'payroll',
    name: 'Payroll Data',
    description: 'Salary, deductions, and payment information',
    icon: Database,
    availableFields: [
      { id: 'employee_name', name: 'Employee Name', type: 'text', category: 'Employee' },
      { id: 'department', name: 'Department', type: 'text', category: 'Employee' },
      { id: 'employee_id', name: 'Employee ID', type: 'text', category: 'Employee' },
      { id: 'basic_salary', name: 'Basic Salary', type: 'number', category: 'Salary' },
      { id: 'allowances', name: 'Total Allowances', type: 'number', category: 'Salary' },
      { id: 'gross_salary', name: 'Gross Salary', type: 'number', category: 'Salary' },
      { id: 'epf_employee', name: 'EPF (Employee)', type: 'number', category: 'Deductions' },
      { id: 'epf_employer', name: 'EPF (Employer)', type: 'number', category: 'Deductions' },
      { id: 'socso', name: 'SOCSO', type: 'number', category: 'Deductions' },
      { id: 'eis', name: 'EIS', type: 'number', category: 'Deductions' },
      { id: 'pcb', name: 'PCB/Tax', type: 'number', category: 'Deductions' },
      { id: 'net_salary', name: 'Net Salary', type: 'number', category: 'Salary' },
      { id: 'payment_date', name: 'Payment Date', type: 'date', category: 'Payment' },
      { id: 'payment_method', name: 'Payment Method', type: 'text', category: 'Payment' },
    ],
  },
  {
    id: 'employees',
    name: 'Employee Information',
    description: 'Employee profiles, demographics, and employment details',
    icon: Database,
    availableFields: [
      { id: 'employee_id', name: 'Employee ID', type: 'text', category: 'Basic' },
      { id: 'full_name', name: 'Full Name', type: 'text', category: 'Basic' },
      { id: 'email', name: 'Email', type: 'text', category: 'Contact' },
      { id: 'phone', name: 'Phone Number', type: 'text', category: 'Contact' },
      { id: 'department', name: 'Department', type: 'text', category: 'Employment' },
      { id: 'position', name: 'Position', type: 'text', category: 'Employment' },
      { id: 'employment_type', name: 'Employment Type', type: 'text', category: 'Employment' },
      { id: 'join_date', name: 'Join Date', type: 'date', category: 'Employment' },
      { id: 'status', name: 'Status', type: 'text', category: 'Employment' },
      { id: 'salary', name: 'Current Salary', type: 'number', category: 'Compensation' },
      { id: 'nationality', name: 'Nationality', type: 'text', category: 'Demographics' },
      { id: 'ic_number', name: 'IC/Passport Number', type: 'text', category: 'Demographics' },
      { id: 'epf_number', name: 'EPF Number', type: 'text', category: 'Statutory' },
      { id: 'socso_number', name: 'SOCSO Number', type: 'text', category: 'Statutory' },
    ],
  },
  {
    id: 'performance',
    name: 'Performance Metrics',
    description: 'Attendance performance, punctuality, and KPIs',
    icon: Database,
    availableFields: [
      { id: 'employee_name', name: 'Employee Name', type: 'text', category: 'Employee' },
      { id: 'department', name: 'Department', type: 'text', category: 'Employee' },
      { id: 'total_days_worked', name: 'Total Days Worked', type: 'number', category: 'Attendance' },
      { id: 'on_time_days', name: 'On-Time Days', type: 'number', category: 'Attendance' },
      { id: 'late_days', name: 'Late Days', type: 'number', category: 'Attendance' },
      { id: 'punctuality_rate', name: 'Punctuality Rate (%)', type: 'number', category: 'Attendance' },
      { id: 'avg_hours_per_day', name: 'Avg Hours/Day', type: 'number', category: 'Productivity' },
      { id: 'total_hours_worked', name: 'Total Hours Worked', type: 'number', category: 'Productivity' },
      { id: 'leave_taken', name: 'Leave Days Taken', type: 'number', category: 'Leave' },
      { id: 'leave_balance', name: 'Leave Balance', type: 'number', category: 'Leave' },
    ],
  },
];

const OPERATORS = [
  { value: 'equals', label: 'Equals', types: ['text', 'number', 'date', 'boolean'] },
  { value: 'not_equals', label: 'Not Equals', types: ['text', 'number', 'date', 'boolean'] },
  { value: 'contains', label: 'Contains', types: ['text'] },
  { value: 'starts_with', label: 'Starts With', types: ['text'] },
  { value: 'greater_than', label: 'Greater Than', types: ['number', 'date'] },
  { value: 'less_than', label: 'Less Than', types: ['number', 'date'] },
  { value: 'between', label: 'Between', types: ['number', 'date'] },
  { value: 'is_empty', label: 'Is Empty', types: ['text', 'number', 'date'] },
  { value: 'is_not_empty', label: 'Is Not Empty', types: ['text', 'number', 'date'] },
];

export const CustomReportBuilder = ({ onGenerateReport }: CustomReportBuilderProps) => {
  const { currentCompany } = useCompanyContext();
  const [reportName, setReportName] = useState('');
  const [dataSource, setDataSource] = useState<DataSource | null>(null);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [filters, setFilters] = useState<Filter[]>([]);
  const [groupBy, setGroupBy] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<{ field: string; order: 'asc' | 'desc' }[]>([]);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel' | 'csv'>('excel');
  const [activeStep, setActiveStep] = useState<'source' | 'fields' | 'filters' | 'output'>('source');

  const handleSelectDataSource = (sourceId: string) => {
    const source = DATA_SOURCES.find(ds => ds.id === sourceId);
    setDataSource(source || null);
    setSelectedFields([]);
    setFilters([]);
    setGroupBy([]);
    setSortBy([]);
    setActiveStep('fields');
  };

  const toggleField = (fieldId: string) => {
    setSelectedFields(prev =>
      prev.includes(fieldId)
        ? prev.filter(f => f !== fieldId)
        : [...prev, fieldId]
    );
  };

  const addFilter = () => {
    setFilters([
      ...filters,
      {
        id: Math.random().toString(),
        field: dataSource?.availableFields[0]?.id || '',
        operator: 'equals',
        value: '',
      },
    ]);
  };

  const removeFilter = (id: string) => {
    setFilters(filters.filter(f => f.id !== id));
  };

  const updateFilter = (id: string, updates: Partial<Filter>) => {
    setFilters(filters.map(f => (f.id === id ? { ...f, ...updates } : f)));
  };

  const handleGenerate = () => {
    if (!dataSource || selectedFields.length === 0) {
      alert('Please select a data source and at least one field');
      return;
    }

    const config: ReportConfig = {
      name: reportName || `${dataSource.name} Report`,
      dataSource: dataSource.id,
      selectedFields,
      filters,
      groupBy,
      sortBy,
      exportFormat,
    };

    console.log('Generating custom report:', config);
    alert(`Custom Report Generated!\n\nName: ${config.name}\nData Source: ${dataSource.name}\nFields: ${selectedFields.length}\nFilters: ${filters.length}\nFormat: ${exportFormat.toUpperCase()}\n\nIn production, this would fetch data and generate the file.`);
    
    onGenerateReport(config);
  };

  // Group fields by category
  const fieldsByCategory = dataSource?.availableFields.reduce((acc, field) => {
    if (!acc[field.category]) acc[field.category] = [];
    acc[field.category].push(field);
    return acc;
  }, {} as Record<string, Field[]>) || {};

  const steps = [
    { id: 'source', label: 'Data Source', icon: Database },
    { id: 'fields', label: 'Select Fields', icon: Columns3 },
    { id: 'filters', label: 'Add Filters', icon: FilterIcon },
    { id: 'output', label: 'Output', icon: Download },
  ];

  return (
    <div className="space-y-6">
      {/* Progress Steps */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = activeStep === step.id;
              const isCompleted = 
                (step.id === 'source' && dataSource) ||
                (step.id === 'fields' && selectedFields.length > 0) ||
                (step.id === 'filters' && true) ||
                (step.id === 'output' && true);

              return (
                <div key={step.id} className="flex items-center flex-1">
                  <button
                    onClick={() => setActiveStep(step.id as any)}
                    className={`flex flex-col items-center space-y-2 flex-1 ${
                      isActive ? 'text-indigo-600' : isCompleted ? 'text-green-600' : 'text-gray-400'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        isActive
                          ? 'bg-indigo-600 text-white'
                          : isCompleted
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-sm font-medium">{step.label}</span>
                  </button>
                  {index < steps.length - 1 && (
                    <div className="flex-1 h-0.5 bg-gray-300 mx-2" />
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Data Source */}
          {activeStep === 'source' && (
            <Card>
              <CardHeader>
                <CardTitle>Select Data Source</CardTitle>
                <CardDescription>Choose the type of data you want to report on</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {DATA_SOURCES.map((source) => {
                    const Icon = source.icon;
                    const isSelected = dataSource?.id === source.id;
                    return (
                      <Card
                        key={source.id}
                        className={`cursor-pointer transition-all hover:shadow-lg ${
                          isSelected ? 'ring-2 ring-indigo-500 bg-indigo-50 dark:bg-indigo-950' : ''
                        }`}
                        onClick={() => handleSelectDataSource(source.id)}
                      >
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex items-center space-x-2">
                              <Icon className="w-5 h-5 text-indigo-600" />
                              <CardTitle className="text-base">{source.name}</CardTitle>
                            </div>
                            {isSelected && <Badge>Selected</Badge>}
                          </div>
                          <CardDescription className="text-sm">{source.description}</CardDescription>
                          <p className="text-xs text-gray-500 mt-2">
                            {source.availableFields.length} fields available
                          </p>
                        </CardHeader>
                      </Card>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Field Selection */}
          {activeStep === 'fields' && dataSource && (
            <Card>
              <CardHeader>
                <CardTitle>Select Fields to Include</CardTitle>
                <CardDescription>
                  Choose which data columns to include in your report ({selectedFields.length} selected)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(fieldsByCategory).map(([category, fields]) => (
                    <div key={category}>
                      <h4 className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-2">
                        {category}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {fields.map((field) => (
                          <div key={field.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={field.id}
                              checked={selectedFields.includes(field.id)}
                              onCheckedChange={() => toggleField(field.id)}
                            />
                            <Label htmlFor={field.id} className="text-sm cursor-pointer">
                              {field.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                      <Separator className="mt-3" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Filters */}
          {activeStep === 'filters' && dataSource && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Add Filters (Optional)</CardTitle>
                    <CardDescription>Filter the data to show only what you need</CardDescription>
                  </div>
                  <Button onClick={addFilter} size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Filter
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {filters.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FilterIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No filters added</p>
                    <p className="text-xs mt-1">Click "Add Filter" to start filtering your data</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filters.map((filter, index) => (
                      <div key={filter.id} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Filter {index + 1}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFilter(filter.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <Label className="text-xs">Field</Label>
                            <Select
                              value={filter.field}
                              onValueChange={(value) => updateFilter(filter.id, { field: value })}
                            >
                              <SelectTrigger className="text-sm">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {dataSource.availableFields.map((field) => (
                                  <SelectItem key={field.id} value={field.id}>
                                    {field.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label className="text-xs">Condition</Label>
                            <Select
                              value={filter.operator}
                              onValueChange={(value) => updateFilter(filter.id, { operator: value })}
                            >
                              <SelectTrigger className="text-sm">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {OPERATORS.map((op) => (
                                  <SelectItem key={op.value} value={op.value}>
                                    {op.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label className="text-xs">Value</Label>
                            <Input
                              value={filter.value}
                              onChange={(e) => updateFilter(filter.id, { value: e.target.value })}
                              placeholder="Enter value..."
                              className="text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Step 4: Output Configuration */}
          {activeStep === 'output' && dataSource && (
            <Card>
              <CardHeader>
                <CardTitle>Configure Output</CardTitle>
                <CardDescription>Set report name, grouping, sorting, and export format</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Report Name */}
                <div className="space-y-2">
                  <Label>Report Name</Label>
                  <Input
                    value={reportName}
                    onChange={(e) => setReportName(e.target.value)}
                    placeholder={`${dataSource.name} Report`}
                  />
                </div>

                <Separator />

                {/* Group By */}
                <div className="space-y-2">
                  <Label>Group By (Optional)</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedFields.map((fieldId) => {
                      const field = dataSource.availableFields.find(f => f.id === fieldId);
                      if (!field) return null;
                      return (
                        <div key={fieldId} className="flex items-center space-x-2">
                          <Checkbox
                            id={`group-${fieldId}`}
                            checked={groupBy.includes(fieldId)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setGroupBy([...groupBy, fieldId]);
                              } else {
                                setGroupBy(groupBy.filter(g => g !== fieldId));
                              }
                            }}
                          />
                          <Label htmlFor={`group-${fieldId}`} className="text-sm cursor-pointer">
                            {field.name}
                          </Label>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <Separator />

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
                          <span>PDF Document (Formatted)</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="excel">
                        <div className="flex items-center space-x-2">
                          <FileSpreadsheet className="w-4 h-4 text-green-600" />
                          <span>Excel Spreadsheet (Editable)</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="csv">
                        <div className="flex items-center space-x-2">
                          <FileText className="w-4 h-4 text-blue-600" />
                          <span>CSV File (Data Only)</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar: Report Summary & Actions */}
        <div className="space-y-4">
          {/* Report Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Report Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <span className="text-gray-500">Data Source:</span>
                <p className="font-medium">{dataSource?.name || 'Not selected'}</p>
              </div>
              <Separator />
              <div>
                <span className="text-gray-500">Fields:</span>
                <p className="font-medium">{selectedFields.length} selected</p>
              </div>
              <Separator />
              <div>
                <span className="text-gray-500">Filters:</span>
                <p className="font-medium">{filters.length} active</p>
              </div>
              <Separator />
              <div>
                <span className="text-gray-500">Group By:</span>
                <p className="font-medium">{groupBy.length > 0 ? `${groupBy.length} fields` : 'None'}</p>
              </div>
              <Separator />
              <div>
                <span className="text-gray-500">Format:</span>
                <p className="font-medium uppercase">{exportFormat}</p>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardContent className="pt-6 space-y-3">
              <Button
                onClick={handleGenerate}
                disabled={!dataSource || selectedFields.length === 0}
                className="w-full bg-indigo-600 hover:bg-indigo-700"
              >
                <Play className="w-4 h-4 mr-2" />
                Generate Report
              </Button>
              
              <Button variant="outline" className="w-full" disabled>
                <Save className="w-4 h-4 mr-2" />
                Save Template
              </Button>
            </CardContent>
          </Card>

          {/* Quick Tips */}
          <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 border-indigo-200">
            <CardHeader>
              <CardTitle className="text-sm">Builder Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-gray-700 dark:text-gray-300">
              <p>✓ Start by selecting a data source</p>
              <p>✓ Pick the fields you want to see</p>
              <p>✓ Add filters to refine your data</p>
              <p>✓ Group data for better insights</p>
              <p>✓ Export in your preferred format</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};






