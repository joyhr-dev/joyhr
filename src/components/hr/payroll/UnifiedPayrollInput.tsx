import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, ArrowRight, TrendingUp, Clock, DollarSign, Gift, Save, User, Calculator as CalculatorIcon, Plus, Minus, Search, Filter, FileText, Calendar } from "lucide-react";
import { PayrollRunOptions } from "./PayrollRunCreation";
import { Employee, AllowanceType } from "@/types/payroll";
import { OvertimeCalculator } from "./OvertimeCalculator";
import { AdditionalSalaryManager, AdditionalSalaryEntry } from "./AdditionalSalaryManager";
import { AllowancesManager, AllowanceEntry } from "./AllowancesManager";
import { ClaimsManager, ClaimEntry } from "./ClaimsManager";
import { DeductionsManager, DeductionEntry } from "./DeductionsManager";
import { LeavePayrollManager, LeavePayrollData } from "./LeavePayrollManager";
import { Separator } from "@/components/ui/separator";

interface UnifiedPayrollInputProps {
  employees: Employee[];
  payrollOptions: PayrollRunOptions;
  allowanceTypes: AllowanceType[];
  payrollMonth?: number;
  payrollYear?: number;
  onComplete: (paymentsData: Record<string, EmployeePayrollData>) => void;
  onBack: () => void;
}

interface OvertimeEntry {
  id: string;
  hours: number;
  factor: number;
  amount: number;
}

interface EmployeePayrollData {
  // Additional Payments (from Step 1 checkboxes)
  incentives?: number;
  overtime?: number;
  overtimeEntries?: OvertimeEntry[];
  additionalSalary?: number;
  additionalSalaryEntries?: AdditionalSalaryEntry[];
  bonus?: number;
  claims?: number;
  claimEntries?: ClaimEntry[];
  
  // Leave-related (combined: can be + or -)
  leave?: number; // Net leave adjustment (paid - unpaid)
  leaveData?: LeavePayrollData;
  
  // Allowances & Deductions (with detailed entries)
  allowances?: number;
  allowanceEntries?: AllowanceEntry[];
  deductions?: number;
  deductionEntries?: DeductionEntry[];
}

export const UnifiedPayrollInput = ({
  employees,
  payrollOptions,
  allowanceTypes,
  payrollMonth = new Date().getMonth() + 1,
  payrollYear = new Date().getFullYear(),
  onComplete,
  onBack
}: UnifiedPayrollInputProps) => {
  console.log('🎯 UnifiedPayrollInput received:', {
    employeeCount: employees.length,
    payrollOptions,
    allowanceTypes: allowanceTypes.length,
    payrollPeriod: `${payrollMonth}/${payrollYear}`
  });

  // Initialize unified data for all employees
  const [employeeData, setEmployeeData] = useState<Record<string, EmployeePayrollData>>(() => {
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
    return initial;
  });

  const [openOvertimeDialog, setOpenOvertimeDialog] = useState<string | null>(null);
  const [openAdditionalSalaryDialog, setOpenAdditionalSalaryDialog] = useState<string | null>(null);
  const [openAllowancesDialog, setOpenAllowancesDialog] = useState<string | null>(null);
  const [openClaimsDialog, setOpenClaimsDialog] = useState<string | null>(null);
  const [openLeaveDialog, setOpenLeaveDialog] = useState<string | null>(null);
  const [openDeductionsDialog, setOpenDeductionsDialog] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');

  // Safety check
  if (!employees || employees.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Employees Selected</CardTitle>
          <CardDescription>Please go back and select employees</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </CardContent>
      </Card>
    );
  }

  const handleSimpleAmountChange = (employeeId: string, field: 'incentives' | 'additionalSalary' | 'bonus', value: string) => {
    const numValue = parseFloat(value) || 0;
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        [field]: numValue
      }
    }));
  };

  const handleOvertimeChange = (employeeId: string, total: number, entries: OvertimeEntry[]) => {
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        overtime: total,
        overtimeEntries: entries
      }
    }));
  };

  const handleAdditionalSalaryChange = (employeeId: string, total: number, entries: AdditionalSalaryEntry[]) => {
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        additionalSalary: total,
        additionalSalaryEntries: entries
      }
    }));
  };

  const handleAllowancesChange = (employeeId: string, total: number, entries: AllowanceEntry[]) => {
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        allowances: total,
        allowanceEntries: entries
      }
    }));
  };

  const handleClaimsChange = (employeeId: string, total: number, entries: ClaimEntry[]) => {
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        claims: total,
        claimEntries: entries
      }
    }));
  };

  const handleDeductionsChange = (employeeId: string, total: number, entries: DeductionEntry[]) => {
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        deductions: total,
        deductionEntries: entries
      }
    }));
  };

  const handleLeaveChange = (employeeId: string, leaveData: LeavePayrollData) => {
    setEmployeeData(prev => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        leave: leaveData.netLeaveAdjustment, // Can be positive or negative
        leaveData: leaveData
      }
    }));
  };

  // Get unique departments for filter
  const departments = useMemo(() => {
    const depts = new Set(employees.map(e => e.department).filter(Boolean));
    return Array.from(depts).sort();
  }, [employees]);

  // Filter employees based on search and department
  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      // Search filter
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = !searchTerm || 
        emp.full_name.toLowerCase().includes(searchLower) ||
        emp.employee_id?.toLowerCase().includes(searchLower) ||
        emp.department?.toLowerCase().includes(searchLower);

      // Department filter
      const matchesDepartment = departmentFilter === 'all' || emp.department === departmentFilter;

      return matchesSearch && matchesDepartment;
    });
  }, [employees, searchTerm, departmentFilter]);

  const calculateEmployeeTotal = (empData: EmployeePayrollData): number => {
    let total = 0;
    if (empData.incentives) total += empData.incentives;
    if (empData.overtime) total += empData.overtime;
    if (empData.additionalSalary) total += empData.additionalSalary;
    if (empData.bonus) total += empData.bonus;
    if (empData.claims) total += empData.claims;
    if (empData.allowances) total += empData.allowances;
    // Leave can be positive (paid) or negative (unpaid)
    if (empData.leave) total += empData.leave;
    // Other deductions are subtracted
    if (empData.deductions) total -= empData.deductions;
    return total;
  };

  const calculateGrossPay = (employee: Employee, empData: EmployeePayrollData): number => {
    const basicSalary = employee.basic_salary || 0;
    const additionalPayments = calculateEmployeeTotal(empData);
    return basicSalary + additionalPayments;
  };

  const calculateNetPay = (employee: Employee, empData: EmployeePayrollData): number => {
    const grossPay = calculateGrossPay(employee, empData);
    // For now, net = gross (deductions will be calculated in MTD step)
    return grossPay;
  };

  const calculateGrandTotal = (): number => {
    return Object.values(employeeData).reduce((sum, empData) => {
      return sum + calculateEmployeeTotal(empData);
    }, 0);
  };

  const activePaymentTypes = [
    payrollOptions.includeIncentives && { key: 'incentives', label: 'Incentives', icon: TrendingUp, color: 'text-green-600', hasManager: false },
    payrollOptions.includeOvertime && { key: 'overtime', label: 'Overtime', icon: Clock, color: 'text-orange-600', hasManager: true },
    payrollOptions.includeAdditionalSalary && { key: 'additionalSalary', label: 'Additional Salary', icon: DollarSign, color: 'text-blue-600', hasManager: true },
    payrollOptions.includeBonus && { key: 'bonus', label: 'Bonus', icon: Gift, color: 'text-purple-600', hasManager: false },
    payrollOptions.includeClaims && { key: 'claims', label: 'Claims', icon: FileText, color: 'text-cyan-600', hasManager: true },
    payrollOptions.includeAllowances && { key: 'allowances', label: 'Allowances', icon: Plus, color: 'text-green-600', hasManager: true },
    payrollOptions.includeLeave && { key: 'leave', label: 'Leave Adjustment', icon: Calendar, color: 'text-blue-600', hasManager: true },
    payrollOptions.includeDeductions && { key: 'deductions', label: 'Other Deductions', icon: Minus, color: 'text-red-600', hasManager: true },
  ].filter(Boolean) as Array<{ key: string; label: string; icon: any; color: string; hasManager: boolean }>;

  return (
    <div className="space-y-6">
      {/* Summary Header with Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-6 h-6 text-blue-600" />
                Payroll Input - {filteredEmployees.length} of {employees.length} Employee{employees.length !== 1 ? 's' : ''}
              </CardTitle>
              <CardDescription className="mt-1">
                Enter all payment information in the table below
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              {activePaymentTypes.map(type => (
                <Badge key={type.key} variant="secondary" className="flex items-center gap-1">
                  <type.icon className={`w-3 h-3 ${type.color}`} />
                  {type.label}
                </Badge>
              ))}
              <Badge variant="outline" className="text-xs">
                {activePaymentTypes.length} components selected
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="flex items-center gap-2 flex-1 max-w-sm">
              <Search className="w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, ID, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-9"
              />
            </div>

            {/* Department Filter */}
            <div className="flex items-center gap-2 min-w-[200px]">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map(dept => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="text-sm text-muted-foreground">
              {filteredEmployees.length !== employees.length && (
                <span className="text-primary font-medium">{filteredEmployees.length} of {employees.length} shown</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table View */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[1800px]">
              <thead className="sticky top-0 bg-muted z-10">
                <tr className="border-b-2 border-border">
                  <th className="text-left p-3 font-medium sticky left-0 bg-muted z-20 min-w-[250px]">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Employee Info
                    </div>
                  </th>
                  <th className="text-center p-3 font-medium min-w-[120px]">
                    <div className="flex items-center justify-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Basic Salary
                    </div>
                  </th>
                  <th className="text-center p-3 font-medium min-w-[120px]">
                    <div className="flex items-center justify-center gap-2">
                      <User className="w-4 h-4" />
                      Employee Type
                    </div>
                  </th>
                  <th className="text-center p-3 font-medium min-w-[140px]">
                    <div className="flex items-center justify-center gap-2">
                      <Plus className="w-4 h-4" />
                      Assigned Allowances
                    </div>
                  </th>
                  {activePaymentTypes.map(type => (
                    <th key={type.key} className="text-center p-3 font-medium min-w-[200px]">
                      <div className="flex items-center justify-center gap-2">
                        <type.icon className={`w-4 h-4 ${type.color}`} />
                        {type.label}
                      </div>
                    </th>
                  ))}
                  <th className="text-center p-3 font-medium min-w-[120px]">
                    <div className="flex items-center justify-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      Gross Pay
                    </div>
                  </th>
                  <th className="text-center p-3 font-medium min-w-[120px]">
                    <div className="flex items-center justify-center gap-2">
                      <CalculatorIcon className="w-4 h-4" />
                      Net Pay
                    </div>
                  </th>
                  <th className="text-center p-3 font-medium sticky right-0 bg-muted z-20 min-w-[140px]">
                    <div className="font-semibold">Additional Total</div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee, empIndex) => {
                  const empData = employeeData[employee.id];
                  const empTotal = calculateEmployeeTotal(empData);
                  const grossPay = calculateGrossPay(employee, empData);
                  const netPay = calculateNetPay(employee, empData);

                  return (
                    <tr key={employee.id} className={`border-b hover:bg-accent/30 ${empIndex % 2 === 0 ? 'bg-muted/20' : ''}`}>
                      {/* Employee Info - Sticky Left */}
                      <td className="p-3 sticky left-0 bg-background z-10">
                        <div>
                          <div className="font-medium text-sm">{employee.full_name}</div>
                          <div className="text-xs text-muted-foreground">
                            {employee.employee_id} • {employee.department}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {employee.position || 'No Position'}
                          </div>
                        </div>
                      </td>

                      {/* Basic Salary */}
                      <td className="p-3 text-center">
                        <div className="font-semibold text-sm">
                          RM {(employee.basic_salary || 0).toFixed(2)}
                        </div>
                      </td>

                      {/* Employee Type */}
                      <td className="p-3 text-center">
                        <div className="text-sm">
                          {employee.employee_category || 'Regular'}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {employee.tax_category || 'Standard'}
                        </div>
                      </td>

                      {/* Assigned Allowances */}
                      <td className="p-3 text-center">
                        <div className="text-sm">
                          {allowanceTypes.filter(at => 
                            employee.allowance_ids?.includes(at.id)
                          ).length} types
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {allowanceTypes.filter(at => 
                            employee.allowance_ids?.includes(at.id)
                          ).map(at => at.name).join(', ') || 'None'}
                        </div>
                      </td>

                      {/* Payment Columns with Managers */}
                      {activePaymentTypes.map(type => {
                        if (!type.hasManager) {
                          // Simple input for Incentives and Bonus
                          return (
                            <td key={type.key} className="p-2">
                              <div className="flex items-center gap-1">
                                <span className="text-xs text-muted-foreground">RM</span>
                                <Input
                                  type="number"
                                  step="0.01"
                                  placeholder="0.00"
                                  value={empData?.[type.key as keyof EmployeePayrollData] as number || ''}
                                  onChange={(e) => handleSimpleAmountChange(employee.id, type.key as any, e.target.value)}
                                  className="h-9 text-sm"
                                />
                              </div>
                            </td>
                          );
                        }

                        // Manager dialog for complex types
                        const getDialogState = () => {
                          switch (type.key) {
                            case 'overtime': return openOvertimeDialog;
                            case 'additionalSalary': return openAdditionalSalaryDialog;
                            case 'allowances': return openAllowancesDialog;
                            case 'claims': return openClaimsDialog;
                            case 'leave': return openLeaveDialog;
                            case 'deductions': return openDeductionsDialog;
                            default: return null;
                          }
                        };

                        const setDialogState = (open: boolean) => {
                          const empId = open ? employee.id : null;
                          switch (type.key) {
                            case 'overtime': setOpenOvertimeDialog(empId); break;
                            case 'additionalSalary': setOpenAdditionalSalaryDialog(empId); break;
                            case 'allowances': setOpenAllowancesDialog(empId); break;
                            case 'claims': setOpenClaimsDialog(empId); break;
                            case 'leave': setOpenLeaveDialog(empId); break;
                            case 'deductions': setOpenDeductionsDialog(empId); break;
                          }
                        };

                        const getEntriesCount = () => {
                          switch (type.key) {
                            case 'overtime': return empData?.overtimeEntries?.length || 0;
                            case 'additionalSalary': return empData?.additionalSalaryEntries?.length || 0;
                            case 'allowances': return empData?.allowanceEntries?.length || 0;
                            case 'claims': return empData?.claimEntries?.length || 0;
                            case 'leave': 
                              const totalLeaveDays = (empData?.leaveData?.paidLeaveDays || 0) + (empData?.leaveData?.unpaidLeaveDays || 0);
                              return totalLeaveDays > 0 ? totalLeaveDays : 0;
                            case 'deductions': return empData?.deductionEntries?.length || 0;
                            default: return 0;
                          }
                        };

                        return (
                          <td key={type.key} className="p-2">
                            <Dialog open={getDialogState() === employee.id} onOpenChange={(open) => setDialogState(open)}>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm" className="w-full justify-between h-9">
                                  <span className="flex items-center gap-1 text-xs">
                                    <CalculatorIcon className="w-3 h-3" />
                                    {getEntriesCount()}
                                  </span>
                                  <span className="text-xs font-medium">
                                    RM {(empData?.[type.key as keyof EmployeePayrollData] as number || 0).toFixed(2)}
                                  </span>
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>{type.label} - {employee.full_name}</DialogTitle>
                                  <DialogDescription>
                                    {type.key === 'overtime' && 'Formula: (Salary ÷ 26 ÷ 7.5) × Hours × Factor'}
                                    {type.key === 'additionalSalary' && 'Enter arrears, gratuity, compensation, etc.'}
                                    {type.key === 'allowances' && 'Select allowance types and amounts'}
                                    {type.key === 'claims' && 'Enter travel, meal, medical and other claims'}
                                    {type.key === 'leave' && 'Paid leave adds (+), Unpaid leave deducts (-) at daily rate: RM ' + ((employee.basic_salary || 0) / 26).toFixed(2) + '/day'}
                                    {type.key === 'deductions' && 'Deductions from gross or net salary'}
                                  </DialogDescription>
                                </DialogHeader>
                                
                                {type.key === 'overtime' && (
                                  <OvertimeCalculator
                                    employeeId={employee.id}
                                    employeeName={employee.full_name}
                                    basicSalary={employee.basic_salary || 0}
                                    onChange={(total, entries) => handleOvertimeChange(employee.id, total, entries)}
                                    initialEntries={empData?.overtimeEntries}
                                  />
                                )}
                                
                                {type.key === 'additionalSalary' && (
                                  <AdditionalSalaryManager
                                    employeeId={employee.id}
                                    employeeName={employee.full_name}
                                    onChange={(total, entries) => handleAdditionalSalaryChange(employee.id, total, entries)}
                                    initialEntries={empData?.additionalSalaryEntries}
                                  />
                                )}
                                
                                {type.key === 'allowances' && (
                                  <AllowancesManager
                                    employeeId={employee.id}
                                    employeeName={employee.full_name}
                                    allowanceTypes={allowanceTypes}
                                    onChange={(total, entries) => handleAllowancesChange(employee.id, total, entries)}
                                    initialEntries={empData?.allowanceEntries}
                                  />
                                )}
                                
                                {type.key === 'claims' && (
                                  <ClaimsManager
                                    employeeId={employee.id}
                                    employeeName={employee.full_name}
                                    onChange={(total, entries) => handleClaimsChange(employee.id, total, entries)}
                                    initialEntries={empData?.claimEntries}
                                  />
                                )}
                                
                                {type.key === 'leave' && (
                                  <LeavePayrollManager
                                    employeeId={employee.id}
                                    employeeName={employee.full_name}
                                    basicSalary={employee.basic_salary || 0}
                                    payrollMonth={payrollMonth}
                                    payrollYear={payrollYear}
                                    onChange={(data) => handleLeaveChange(employee.id, data)}
                                    initialData={empData?.leaveData}
                                  />
                                )}
                                
                                {type.key === 'deductions' && (
                                  <DeductionsManager
                                    employeeId={employee.id}
                                    employeeName={employee.full_name}
                                    onChange={(total, entries) => handleDeductionsChange(employee.id, total, entries)}
                                    initialEntries={empData?.deductionEntries}
                                  />
                                )}

                                <div className="flex justify-end pt-4">
                                  <Button onClick={() => setDialogState(false)}>
                                    Done
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </td>
                        );
                      })}

                      {/* Gross Pay */}
                      <td className="p-3 text-center">
                        <div className="font-semibold text-green-600">
                          RM {grossPay.toFixed(2)}
                        </div>
                      </td>

                      {/* Net Pay */}
                      <td className="p-3 text-center">
                        <div className="font-semibold text-blue-600">
                          RM {netPay.toFixed(2)}
                        </div>
                      </td>

                      {/* Additional Total - Sticky Right */}
                      <td className="p-3 sticky right-0 bg-background z-10 border-l-2 border-primary/20 text-center">
                        <div className="font-semibold text-primary">
                          RM {empTotal.toFixed(2)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* Grand Total Row */}
              <tfoot className="sticky bottom-0 bg-primary/5 border-t-2 border-primary/30">
                <tr>
                  <td className="p-3 sticky left-0 bg-primary/5 z-20 font-bold">
                    Grand Total
                  </td>
                  {/* Basic Salary Total */}
                  <td className="p-3">
                    <div className="font-semibold text-primary text-sm">
                      RM {filteredEmployees.reduce((sum, emp) => sum + (emp.basic_salary || 0), 0).toFixed(2)}
                    </div>
                  </td>
                  {/* Employee Type - Empty */}
                  <td className="p-3"></td>
                  {/* Assigned Allowances - Empty */}
                  <td className="p-3"></td>
                  {activePaymentTypes.map(type => (
                    <td key={type.key} className="p-3">
                      <div className="font-semibold text-primary text-sm">
                        RM {filteredEmployees.reduce((sum, emp) => {
                          const val = employeeData[emp.id]?.[type.key as keyof EmployeePayrollData];
                          return sum + (typeof val === 'number' ? val : 0);
                        }, 0).toFixed(2)}
                      </div>
                    </td>
                  ))}
                  {/* Gross Pay Total */}
                  <td className="p-3">
                    <div className="font-semibold text-primary text-sm">
                      RM {filteredEmployees.reduce((sum, emp) => {
                        const empData = employeeData[emp.id];
                        return sum + calculateGrossPay(emp, empData);
                      }, 0).toFixed(2)}
                    </div>
                  </td>
                  {/* Net Pay Total */}
                  <td className="p-3">
                    <div className="font-semibold text-primary text-sm">
                      RM {filteredEmployees.reduce((sum, emp) => {
                        const empData = employeeData[emp.id];
                        return sum + calculateNetPay(emp, empData);
                      }, 0).toFixed(2)}
                    </div>
                  </td>
                  <td className="p-3 sticky right-0 bg-primary/5 z-20 border-l-2 border-primary/30">
                    <div className="font-bold text-lg text-primary">
                      RM {calculateGrandTotal().toFixed(2)}
                    </div>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Navigation & Summary Footer */}
      <Card className="border-primary/30">
        <CardContent className="pt-6 pb-6">
          <div className="flex items-center justify-between">
            <Button variant="outline" onClick={onBack} size="lg">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div className="text-center">
              <div className="text-sm font-medium">Total Payments Entered</div>
              <div className="text-2xl font-bold text-primary mt-1">RM {calculateGrandTotal().toFixed(2)}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {filteredEmployees.length} employee{filteredEmployees.length !== 1 ? 's' : ''}
                {filteredEmployees.length !== employees.length && ` (${employees.length - filteredEmployees.length} filtered out)`}
              </div>
            </div>
            <Button onClick={() => onComplete(employeeData)} size="lg">
              <Save className="w-4 h-4 mr-2" />
              Save & Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

