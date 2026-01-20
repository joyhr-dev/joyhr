import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Search, 
  Filter, 
  User, 
  DollarSign, 
  TrendingUp, 
  Clock, 
  Gift, 
  FileText, 
  Plus, 
  Minus, 
  Calendar,
  Calculator as CalculatorIcon,
  CheckCircle,
  AlertCircle,
  Copy,
  ArrowLeft,
  ArrowRight,
  Save,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { Employee, AllowanceType } from '@/types/payroll';
import { PayrollRunOptions } from './PayrollRunCreation';
import { OvertimeCalculator } from './OvertimeCalculator';
import { AdditionalSalaryManager } from './AdditionalSalaryManager';
import { AllowancesManager } from './AllowancesManager';
import { ClaimsManager } from './ClaimsManager';
import { DeductionsManager } from './DeductionsManager';
import { LeavePayrollManager } from './LeavePayrollManager';
import { LeavePayrollData } from './LeavePayrollManager';

interface OvertimeEntry {
  id: string;
  hours: number;
  factor: number;
  amount: number;
}

interface AdditionalSalaryEntry {
  id: string;
  type: string;
  amount: number;
}

interface AllowanceEntry {
  id: string;
  type: string;
  amount: number;
}

interface ClaimEntry {
  id: string;
  type: string;
  amount: number;
}

interface DeductionEntry {
  id: string;
  type: string;
  amount: number;
  deductFrom: 'gross' | 'net';
}

interface EmployeePayrollData {
  // Additional Payments
  incentives?: number;
  overtime?: number;
  overtimeEntries?: OvertimeEntry[];
  additionalSalary?: number;
  additionalSalaryEntries?: AdditionalSalaryEntry[];
  bonus?: number;
  claims?: number;
  claimEntries?: ClaimEntry[];
  
  // Leave-related (combined: can be + or -)
  leave?: number;
  leaveData?: LeavePayrollData;
  
  // Allowances & Deductions
  allowances?: number;
  allowanceEntries?: AllowanceEntry[];
  deductions?: number;
  deductionEntries?: DeductionEntry[];
}

interface MasterDetailPayrollInputProps {
  employees: Employee[];
  payrollOptions: PayrollRunOptions;
  allowanceTypes: AllowanceType[];
  payrollMonth: number;
  payrollYear: number;
  onComplete: (data: Record<string, EmployeePayrollData>) => void;
  onBack: () => void;
}

export const MasterDetailPayrollInput = ({
  employees,
  payrollOptions,
  allowanceTypes,
  payrollMonth,
  payrollYear,
  onComplete,
  onBack
}: MasterDetailPayrollInputProps) => {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [employeeData, setEmployeeData] = useState<Record<string, EmployeePayrollData>>({});
  const [completionStatus, setCompletionStatus] = useState<Record<string, boolean>>({});
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({
    bonus: false,
    leaveAdjustment: true,  // Permanently collapsed
    additionalSalary: true, // Permanently collapsed
    deductions: true        // Permanently collapsed
  });

  // Initialize employee data
  useEffect(() => {
    const initial: Record<string, EmployeePayrollData> = {};
    employees.forEach(emp => {
      initial[emp.id] = {
        ...(payrollOptions.includeIncentives && { incentives: 0 }),
        ...(payrollOptions.includeOvertime && { overtime: 0, overtimeEntries: [] }),
        ...(payrollOptions.includeAdditionalSalary && { additionalSalary: 0, additionalSalaryEntries: [] }),
        ...(payrollOptions.includeBonus && { bonus: 0 }),
        ...(payrollOptions.includeClaims && { claims: 0, claimEntries: [] }),
        ...(payrollOptions.includeLeave && { leave: 0 }),
        ...(payrollOptions.includeAllowances && { allowances: 0, allowanceEntries: [] }),
        ...(payrollOptions.includeDeductions && { deductions: 0, deductionEntries: [] })
      };
    });
    setEmployeeData(initial);
    
    // Set first employee as selected
    if (employees.length > 0) {
      setSelectedEmployeeId(employees[0].id);
    }
  }, [employees, payrollOptions]);

  // Filter employees
  const filteredEmployees = useMemo(() => {
    return employees.filter(employee => {
      const matchesSearch = employee.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           employee.employee_id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDepartment = departmentFilter === 'all' || employee.department === departmentFilter;
      return matchesSearch && matchesDepartment;
    });
  }, [employees, searchTerm, departmentFilter]);

  // Get unique departments
  const departments = useMemo(() => {
    const depts = new Set(employees.map(e => e.department).filter(Boolean));
    return Array.from(depts).sort();
  }, [employees]);

  // Calculate employee totals
  const calculateEmployeeTotal = (empData: EmployeePayrollData | undefined): number => {
    if (!empData) return 0;
    let total = 0;
    if (empData.incentives) total += empData.incentives;
    if (empData.overtime) total += empData.overtime;
    if (empData.additionalSalary) total += empData.additionalSalary;
    if (empData.bonus) total += empData.bonus;
    if (empData.claims) total += empData.claims;
    if (empData.allowances) total += empData.allowances;
    if (empData.leave) total += empData.leave;
    if (empData.deductions) total -= empData.deductions;
    return total;
  };

  const calculateGrossPay = (employee: Employee, empData: EmployeePayrollData | undefined): number => {
    const basicSalary = employee.basic_salary || 0;
    const additionalPayments = calculateEmployeeTotal(empData);
    return basicSalary + additionalPayments;
  };

  const calculateNetPay = (employee: Employee, empData: EmployeePayrollData | undefined): number => {
    const grossPay = calculateGrossPay(employee, empData);
    return grossPay; // Will be updated after MTD calculations
  };

  // Check if employee data is complete
  const isEmployeeComplete = (employeeId: string): boolean => {
    const empData = employeeData[employeeId];
    if (!empData) return false;

    // For now, consider complete if employee data exists
    // In the future, you can add specific validation rules here
    return true;
  };

  // Update completion status
  useEffect(() => {
    const status: Record<string, boolean> = {};
    employees.forEach(emp => {
      status[emp.id] = isEmployeeComplete(emp.id);
    });
    setCompletionStatus(status);
  }, [employeeData, employees, payrollOptions]);

  // Handle data changes
  const handleIncentivesChange = (employeeId: string, value: number) => {
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: { ...prev[employeeId], incentives: value }
    }));
  };

  const handleOvertimeChange = (employeeId: string, total: number, entries: OvertimeEntry[]) => {
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: { ...prev[employeeId], overtime: total, overtimeEntries: entries }
    }));
  };

  const handleAdditionalSalaryChange = (employeeId: string, total: number, entries: AdditionalSalaryEntry[]) => {
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: { ...prev[employeeId], additionalSalary: total, additionalSalaryEntries: entries }
    }));
  };

  const handleBonusChange = (employeeId: string, value: number) => {
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: { ...prev[employeeId], bonus: value }
    }));
  };

  const handleClaimsChange = (employeeId: string, total: number, entries: ClaimEntry[]) => {
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: { ...prev[employeeId], claims: total, claimEntries: entries }
    }));
  };

  const handleAllowancesChange = (employeeId: string, total: number, entries: AllowanceEntry[]) => {
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: { ...prev[employeeId], allowances: total, allowanceEntries: entries }
    }));
  };

  const handleDeductionsChange = (employeeId: string, total: number, entries: DeductionEntry[]) => {
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: { ...prev[employeeId], deductions: total, deductionEntries: entries }
    }));
  };

  const handleLeaveChange = (employeeId: string, leaveData: LeavePayrollData) => {
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        leave: leaveData.netLeaveAdjustment,
        leaveData: leaveData
      }
    }));
  };

  // Toggle collapsible sections
  const toggleSection = (section: string) => {
    setCollapsedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Bulk actions
  const handleBulkApply = (field: string, value: number) => {
    const updatedData = { ...employeeData };
    filteredEmployees.forEach(emp => {
      if (updatedData[emp.id]) {
        updatedData[emp.id] = { ...updatedData[emp.id], [field]: value };
      }
    });
    setEmployeeData(updatedData);
  };

  const selectedEmployee = employees.find(emp => emp.id === selectedEmployeeId);
  const selectedEmployeeData = selectedEmployee ? employeeData[selectedEmployee.id] : null;

  const completedCount = Object.values(completionStatus).filter(Boolean).length;
  const totalCount = employees.length;

  return (
    <div className="flex h-[calc(100vh-200px)] gap-4">
      {/* Left Sidebar - Employee List */}
      <div className="w-1/3 min-w-[300px] flex flex-col">
        <Card className="flex-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="w-5 h-5" />
              Employees ({completedCount}/{totalCount} Complete)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Search and Filter */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search employees..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <select
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="flex-1 px-3 py-2 border rounded-md text-sm"
                >
                  <option value="all">All Departments</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Employee List */}
            <ScrollArea className="h-[400px]">
              <div className="space-y-2">
                {filteredEmployees.map((employee) => {
                  const empData = employeeData[employee.id];
                  const isComplete = completionStatus[employee.id];
                  const isSelected = selectedEmployeeId === employee.id;
                  const grossPay = calculateGrossPay(employee, empData);
                  const additionalTotal = calculateEmployeeTotal(empData);

                  return (
                    <div
                      key={employee.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-all hover:bg-accent/50 ${
                        isSelected ? 'bg-primary/10 border-primary' : 'bg-card'
                      }`}
                      onClick={() => setSelectedEmployeeId(employee.id)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="font-medium text-sm">{employee.full_name}</div>
                          {isComplete ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-orange-500" />
                          )}
                        </div>
                        <Badge variant={isComplete ? "default" : "secondary"}>
                          {isComplete ? "Complete" : "Pending"}
                        </Badge>
                      </div>
                      
                      <div className="text-xs text-muted-foreground space-y-1">
                        <div>{employee.employee_id} • {employee.department}</div>
                        <div>Basic: RM {(employee.basic_salary || 0).toFixed(2)}</div>
                        <div className="flex justify-between">
                          <span>Gross: RM {grossPay.toFixed(2)}</span>
                          <span className="text-primary">+RM {additionalTotal.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>

            {/* Bulk Actions */}
            <div className="pt-4 border-t">
              <div className="text-sm font-medium mb-2">Quick Actions</div>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => handleBulkApply('bonus', 200)}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Add RM 200 Bonus to All
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => handleBulkApply('incentives', 100)}
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Add RM 100 Incentive to All
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right Panel - Employee Details */}
      <div className="flex-1 flex flex-col">
        {selectedEmployee && selectedEmployeeData ? (
          <Card className="flex-1">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    {selectedEmployee.full_name}
                  </CardTitle>
                  <div className="text-sm text-muted-foreground mt-1">
                    {selectedEmployee.employee_id} • {selectedEmployee.department} • {selectedEmployee.position}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    {selectedEmployee.employee_category || 'Regular'}
                  </Badge>
                  <Badge variant="outline">
                    {selectedEmployee.tax_category || 'Standard'}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Basic Info Summary */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Basic Salary</div>
                  <div className="font-semibold text-lg">RM {(selectedEmployee.basic_salary || 0).toFixed(2)}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Gross Pay</div>
                  <div className="font-semibold text-lg text-green-600">
                    RM {calculateGrossPay(selectedEmployee, selectedEmployeeData).toFixed(2)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Net Pay</div>
                  <div className="font-semibold text-lg text-blue-600">
                    RM {calculateNetPay(selectedEmployee, selectedEmployeeData).toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Assigned Allowances */}
              <div className="space-y-2">
                <div className="text-sm font-medium">Assigned Allowances</div>
                <div className="flex flex-wrap gap-2">
                  {allowanceTypes.filter(at => 
                    selectedEmployee.allowance_ids?.includes(at.id)
                  ).map(allowance => (
                    <Badge key={allowance.id} variant="secondary">
                      {allowance.name}: RM {allowance.amount.toFixed(2)}
                    </Badge>
                  ))}
                  {allowanceTypes.filter(at => 
                    selectedEmployee.allowance_ids?.includes(at.id)
                  ).length === 0 && (
                    <span className="text-sm text-muted-foreground">No allowances assigned</span>
                  )}
                </div>
              </div>

              <Separator />

              {/* Payment Input Sections - Single Column */}
              <div className="space-y-4">
                {/* Incentives - Always Visible */}
                {payrollOptions.includeIncentives && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      Incentives
                    </label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={selectedEmployeeData.incentives || ''}
                      onChange={(e) => handleIncentivesChange(selectedEmployee.id, parseFloat(e.target.value) || 0)}
                      className="text-right"
                    />
                  </div>
                )}

                {/* Overtime - Always Visible */}
                {payrollOptions.includeOvertime && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2">
                      <Clock className="w-4 h-4 text-orange-600" />
                      Overtime
                    </label>
                    <OvertimeCalculator
                      employeeId={selectedEmployee.id}
                      employeeName={selectedEmployee.full_name}
                      basicSalary={selectedEmployee.basic_salary || 0}
                      onChange={handleOvertimeChange}
                      initialEntries={selectedEmployeeData.overtimeEntries}
                    />
                  </div>
                )}

                {/* Claims - Always Visible */}
                {payrollOptions.includeClaims && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2">
                      <FileText className="w-4 h-4 text-cyan-600" />
                      Claims
                    </label>
                    <ClaimsManager
                      employeeId={selectedEmployee.id}
                      employeeName={selectedEmployee.full_name}
                      onChange={handleClaimsChange}
                      initialEntries={selectedEmployeeData.claimEntries}
                    />
                  </div>
                )}

                {/* Allowances - Always Visible */}
                {payrollOptions.includeAllowances && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2">
                      <Plus className="w-4 h-4 text-green-600" />
                      Allowances
                    </label>
                    <AllowancesManager
                      employeeId={selectedEmployee.id}
                      employeeName={selectedEmployee.full_name}
                      allowanceTypes={allowanceTypes}
                      onChange={handleAllowancesChange}
                      initialEntries={selectedEmployeeData.allowanceEntries}
                    />
                  </div>
                )}

                {/* Bonus - Collapsible */}
                {payrollOptions.includeBonus && (
                  <div className="space-y-2">
                    <button
                      onClick={() => toggleSection('bonus')}
                      className="flex items-center justify-between w-full p-2 text-left bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
                    >
                      <label className="text-sm font-medium flex items-center gap-2">
                        <Gift className="w-4 h-4 text-purple-600" />
                        Bonus
                      </label>
                      {collapsedSections.bonus ? (
                        <ChevronRight className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {!collapsedSections.bonus && (
                      <Input
                        type="number"
                        placeholder="0.00"
                        value={selectedEmployeeData.bonus || ''}
                        onChange={(e) => handleBonusChange(selectedEmployee.id, parseFloat(e.target.value) || 0)}
                        className="text-right"
                      />
                    )}
                  </div>
                )}

                {/* Leave Adjustment - Collapsible */}
                {payrollOptions.includeLeave && (
                  <div className="space-y-2">
                    <button
                      onClick={() => toggleSection('leaveAdjustment')}
                      className="flex items-center justify-between w-full p-2 text-left bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
                    >
                      <label className="text-sm font-medium flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        Leave Adjustment
                      </label>
                      {collapsedSections.leaveAdjustment ? (
                        <ChevronRight className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {!collapsedSections.leaveAdjustment && (
                      <LeavePayrollManager
                        employeeId={selectedEmployee.id}
                        employeeName={selectedEmployee.full_name}
                        basicSalary={selectedEmployee.basic_salary || 0}
                        payrollMonth={payrollMonth}
                        payrollYear={payrollYear}
                        onChange={handleLeaveChange}
                        initialData={selectedEmployeeData.leaveData}
                      />
                    )}
                  </div>
                )}

                {/* Additional Salary - Collapsible */}
                {payrollOptions.includeAdditionalSalary && (
                  <div className="space-y-2">
                    <button
                      onClick={() => toggleSection('additionalSalary')}
                      className="flex items-center justify-between w-full p-2 text-left bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
                    >
                      <label className="text-sm font-medium flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-blue-600" />
                        Additional Salary
                      </label>
                      {collapsedSections.additionalSalary ? (
                        <ChevronRight className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {!collapsedSections.additionalSalary && (
                      <AdditionalSalaryManager
                        employeeId={selectedEmployee.id}
                        employeeName={selectedEmployee.full_name}
                        onChange={handleAdditionalSalaryChange}
                        initialEntries={selectedEmployeeData.additionalSalaryEntries}
                      />
                    )}
                  </div>
                )}

                {/* Deductions - Collapsible */}
                {payrollOptions.includeDeductions && (
                  <div className="space-y-2">
                    <button
                      onClick={() => toggleSection('deductions')}
                      className="flex items-center justify-between w-full p-2 text-left bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
                    >
                      <label className="text-sm font-medium flex items-center gap-2">
                        <Minus className="w-4 h-4 text-red-600" />
                        Deductions
                      </label>
                      {collapsedSections.deductions ? (
                        <ChevronRight className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {!collapsedSections.deductions && (
                      <DeductionsManager
                        employeeId={selectedEmployee.id}
                        employeeName={selectedEmployee.full_name}
                        onChange={handleDeductionsChange}
                        initialEntries={selectedEmployeeData.deductionEntries}
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Additional Total Summary */}
              <div className="p-4 bg-primary/5 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Additional Payments Total:</span>
                  <span className="font-bold text-lg text-primary">
                    RM {calculateEmployeeTotal(selectedEmployeeData).toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="flex-1 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Select an employee to view details</p>
            </div>
          </Card>
        )}

        {/* Navigation */}
        <div className="flex justify-between items-center pt-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <div className="flex items-center gap-2">
            <Button variant="outline">
              <Save className="w-4 h-4 mr-2" />
              Save Progress
            </Button>
            <Button 
              onClick={() => onComplete(employeeData)}
              disabled={completedCount < totalCount}
            >
              Continue to MTD Calculation
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
