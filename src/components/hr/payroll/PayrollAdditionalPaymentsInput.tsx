import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, ArrowRight, TrendingUp, Clock, DollarSign, Gift, Save, User, Calculator as CalculatorIcon } from "lucide-react";
import { PayrollRunOptions } from "./PayrollRunCreation";
import { Employee } from "@/types/payroll";
import { OvertimeCalculator } from "./OvertimeCalculator";

interface PayrollAdditionalPaymentsInputProps {
  employees: Employee[];
  payrollOptions: PayrollRunOptions;
  onComplete: (paymentsData: Record<string, EmployeePayments>) => void;
  onBack: () => void;
}

interface OvertimeEntry {
  id: string;
  hours: number;
  factor: number;
  amount: number;
}

interface EmployeePayments {
  incentives?: number;
  overtime?: number;
  overtimeEntries?: OvertimeEntry[];
  additionalSalary?: number;
  bonus?: number;
}

export const PayrollAdditionalPaymentsInput = ({
  employees,
  payrollOptions,
  onComplete,
  onBack
}: PayrollAdditionalPaymentsInputProps) => {
  console.log('🎯 PayrollAdditionalPaymentsInput received:', {
    employeeCount: employees.length,
    employees: employees.map(e => ({ id: e.id, name: e.full_name, salary: e.basic_salary })),
    payrollOptions
  });

  // Initialize payments data for all employees
  const [paymentsData, setPaymentsData] = useState<Record<string, EmployeePayments>>(() => {
    const initial: Record<string, EmployeePayments> = {};
    employees.forEach(emp => {
      initial[emp.id] = {
        ...(payrollOptions.includeIncentives && { incentives: 0 }),
        ...(payrollOptions.includeOvertime && { overtime: 0, overtimeEntries: [] }),
        ...(payrollOptions.includeAdditionalSalary && { additionalSalary: 0 }),
        ...(payrollOptions.includeBonus && { bonus: 0 }),
      };
    });
    return initial;
  });

  const [openOvertimeDialog, setOpenOvertimeDialog] = useState<string | null>(null);

  // Safety check for empty employees
  if (!employees || employees.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Employees Selected</CardTitle>
          <CardDescription>
            Please go back and select employees for this payroll run
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Employee Selection
          </Button>
        </CardContent>
      </Card>
    );
  }

  const handleAmountChange = (employeeId: string, field: keyof EmployeePayments, value: string) => {
    const numValue = parseFloat(value) || 0;
    setPaymentsData(prev => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        [field]: numValue
      }
    }));
  };

  const handleOvertimeChange = (employeeId: string, total: number, entries: OvertimeEntry[]) => {
    setPaymentsData(prev => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        overtime: total,
        overtimeEntries: entries
      }
    }));
  };

  const handleApplyToAll = (field: keyof EmployeePayments, value: string) => {
    const numValue = parseFloat(value) || 0;
    setPaymentsData(prev => {
      const updated = { ...prev };
      Object.keys(updated).forEach(empId => {
        updated[empId] = {
          ...updated[empId],
          [field]: numValue
        };
      });
      return updated;
    });
  };

  const calculateTotals = () => {
    const totals = {
      incentives: 0,
      overtime: 0,
      additionalSalary: 0,
      bonus: 0,
      totalAmount: 0
    };

    Object.values(paymentsData).forEach(emp => {
      if (emp.incentives && typeof emp.incentives === 'number') totals.incentives += emp.incentives;
      if (emp.overtime && typeof emp.overtime === 'number') totals.overtime += emp.overtime;
      if (emp.additionalSalary && typeof emp.additionalSalary === 'number') totals.additionalSalary += emp.additionalSalary;
      if (emp.bonus && typeof emp.bonus === 'number') totals.bonus += emp.bonus;
    });

    totals.totalAmount = totals.incentives + totals.overtime + totals.additionalSalary + totals.bonus;
    return totals;
  };

  const totals = calculateTotals();

  const paymentFields = [
    { 
      key: 'incentives' as keyof EmployeePayments, 
      label: 'Incentives', 
      icon: TrendingUp, 
      color: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-950',
      enabled: payrollOptions.includeIncentives 
    },
    { 
      key: 'overtime' as keyof EmployeePayments, 
      label: 'Overtime', 
      icon: Clock, 
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 dark:bg-orange-950',
      enabled: payrollOptions.includeOvertime 
    },
    { 
      key: 'additionalSalary' as keyof EmployeePayments, 
      label: 'Additional Salary', 
      icon: DollarSign, 
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-950',
      enabled: payrollOptions.includeAdditionalSalary 
    },
    { 
      key: 'bonus' as keyof EmployeePayments, 
      label: 'Bonus', 
      icon: Gift, 
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-950',
      enabled: payrollOptions.includeBonus 
    },
  ].filter(field => field.enabled);

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-blue-600" />
            Additional Payments Input
          </CardTitle>
          <CardDescription>
            Enter additional payment amounts for {employees.length} selected employee{employees.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Selection
            </Button>
            <div className="flex items-center gap-3">
              {paymentFields.map(field => (
                <Badge key={field.key} variant="secondary" className="flex items-center gap-1">
                  <field.icon className={`w-3 h-3 ${field.color}`} />
                  {field.label}
                </Badge>
              ))}
            </div>
            <Button onClick={() => onComplete(paymentsData)}>
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Apply Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Apply to All Employees</CardTitle>
          <CardDescription>Set the same amount for all employees at once</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {paymentFields.map(field => (
              <div key={field.key} className={`p-4 rounded-lg border ${field.bgColor}`}>
                <Label className="flex items-center gap-2 mb-2">
                  <field.icon className={`w-4 h-4 ${field.color}`} />
                  <span className="font-medium">{field.label}</span>
                </Label>
                {field.key === 'overtime' ? (
                  <div className="text-sm text-muted-foreground italic">
                    Use calculator per employee →
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">RM</span>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      onChange={(e) => handleApplyToAll(field.key, e.target.value)}
                      className="flex-1"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Employee Inputs - Efficient Table View */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Individual Employee Amounts</CardTitle>
          <CardDescription>Enter specific amounts for each employee</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-medium bg-muted">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Employee
                    </div>
                  </th>
                  {paymentFields.map(field => (
                    <th key={field.key} className="text-left p-3 font-medium bg-muted min-w-[150px]">
                      <div className="flex items-center gap-2">
                        <field.icon className={`w-4 h-4 ${field.color}`} />
                        {field.label}
                      </div>
                    </th>
                  ))}
                  <th className="text-left p-3 font-medium bg-muted">Total</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee, index) => {
                  // Calculate total, excluding the overtimeEntries array
                  const empData = paymentsData[employee.id] || {};
                  const empTotal = (empData.incentives || 0) + 
                                  (empData.overtime || 0) + 
                                  (empData.additionalSalary || 0) + 
                                  (empData.bonus || 0);
                  
                  return (
                    <tr key={employee.id} className={`border-b hover:bg-accent/50 ${index % 2 === 0 ? 'bg-muted/30' : ''}`}>
                      <td className="p-3">
                        <div>
                          <div className="font-medium">{employee.full_name}</div>
                          <div className="text-xs text-muted-foreground">{employee.employee_id} • {employee.department}</div>
                        </div>
                      </td>
                      {paymentFields.map(field => (
                        <td key={field.key} className="p-3">
                          {field.key === 'overtime' ? (
                            <Dialog open={openOvertimeDialog === employee.id} onOpenChange={(open) => setOpenOvertimeDialog(open ? employee.id : null)}>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm" className="h-8 w-full justify-between">
                                  <span className="flex items-center gap-1">
                                    <CalculatorIcon className="w-3 h-3" />
                                    <span className="text-xs">
                                      {paymentsData[employee.id]?.overtimeEntries?.length || 0} entries
                                    </span>
                                  </span>
                                  <span className="text-xs font-medium">
                                    RM {(paymentsData[employee.id]?.overtime || 0).toFixed(2)}
                                  </span>
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Overtime Calculator - {employee.full_name}</DialogTitle>
                                  <DialogDescription>
                                    Calculate overtime based on hours and overtime factors
                                  </DialogDescription>
                                </DialogHeader>
                                <OvertimeCalculator
                                  employeeId={employee.id}
                                  employeeName={employee.full_name}
                                  basicSalary={employee.basic_salary}
                                  onChange={(total, entries) => handleOvertimeChange(employee.id, total, entries)}
                                  initialEntries={paymentsData[employee.id]?.overtimeEntries}
                                />
                                <div className="flex justify-end pt-4">
                                  <Button onClick={() => setOpenOvertimeDialog(null)}>
                                    Done
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          ) : (
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-muted-foreground">RM</span>
                              <Input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={paymentsData[employee.id]?.[field.key] || ''}
                                onChange={(e) => handleAmountChange(employee.id, field.key, e.target.value)}
                                className="h-8 text-sm"
                              />
                            </div>
                          )}
                        </td>
                      ))}
                      <td className="p-3">
                        <div className="font-medium text-blue-600">
                          RM {empTotal.toFixed(2)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-primary/20 bg-primary/5">
                  <td className="p-3 font-bold">Grand Total</td>
                  {paymentFields.map(field => (
                    <td key={field.key} className="p-3">
                      <div className="font-semibold text-primary">
                        RM {totals[field.key].toFixed(2)}
                      </div>
                    </td>
                  ))}
                  <td className="p-3">
                    <div className="font-bold text-lg text-primary">
                      RM {totals.totalAmount.toFixed(2)}
                    </div>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Bottom Actions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Ready to proceed?</p>
              <p className="text-xs text-muted-foreground">
                Total additional payments: RM {totals.totalAmount.toFixed(2)} across {employees.length} employees
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={onBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button onClick={() => onComplete(paymentsData)} size="lg">
                <Save className="w-4 h-4 mr-2" />
                Save & Continue to Calculation
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

