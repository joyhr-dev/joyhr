import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Edit2, Save, X, Info } from "lucide-react";
import { PayrollEntry } from "@/types/payroll";
import { CalculationExplanationPopover } from "./CalculationExplanationPopover";
import { PayrollCalculationBreakdown } from "./PayrollCalculationBreakdown";

interface PayrollPreviewTableProps {
  entries: PayrollEntry[];
  onEntriesUpdate?: (entries: PayrollEntry[]) => void;
  allowEditing?: boolean;
  employees?: Array<{ id: string; nationality?: string; date_of_birth?: string; }>;
}

export const PayrollPreviewTable = ({ 
  entries, 
  onEntriesUpdate, 
  allowEditing = false,
  employees = []
}: PayrollPreviewTableProps) => {
  const [editingEntry, setEditingEntry] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<PayrollEntry>>({});

  console.log('🔍 PayrollPreviewTable rendered with:', entries.length, 'entries');

  const handleEdit = (entry: PayrollEntry) => {
    setEditingEntry(entry.employee_id);
    setEditValues({
      commission: entry.commission,
      bonus: entry.bonus,
      overtime_amount: entry.overtime_amount
    });
  };

  const handleSave = () => {
    if (editingEntry && onEntriesUpdate) {
      const updatedEntries = entries.map(entry => {
        if (entry.employee_id === editingEntry) {
          const commission = editValues.commission || 0;
          const bonus = editValues.bonus || 0;
          const overtime_amount = editValues.overtime_amount || 0;
          
          // Recalculate gross pay
          const totalAllowances = Object.values(entry.allowances).reduce((sum, amount) => sum + (amount || 0), 0);
          const gross_pay = entry.basic_salary + commission + bonus + overtime_amount + totalAllowances;
          
          // For now, keep the same net pay calculation (would need to recalculate statutory deductions in real implementation)
          const totalStatutoryDeductions = Object.values(entry.statutory_deductions).reduce((sum, amount) => sum + (amount || 0), 0);
          const totalOtherDeductions = Object.values(entry.deductions).reduce((sum, amount) => sum + (amount || 0), 0);
          const net_pay = gross_pay - totalStatutoryDeductions - totalOtherDeductions;
          
          return {
            ...entry,
            commission,
            bonus,
            overtime_amount,
            gross_pay,
            net_pay
          };
        }
        return entry;
      });
      
      onEntriesUpdate(updatedEntries);
    }
    
    setEditingEntry(null);
    setEditValues({});
  };

  const handleCancel = () => {
    setEditingEntry(null);
    setEditValues({});
  };

  // Calculate totals
  const totalGrossPay = entries.reduce((sum, entry) => sum + entry.gross_pay, 0);
  const totalNetPay = entries.reduce((sum, entry) => sum + entry.net_pay, 0);
  const totalEPFEmployee = entries.reduce((sum, entry) => sum + (entry.statutory_deductions.epf_employee || 0), 0);
  const totalEPFEmployer = entries.reduce((sum, entry) => sum + (entry.statutory_deductions.epf_employer || 0), 0);
  const totalEPF = entries.reduce((sum, entry) => sum + entry.statutory_deductions.epf, 0);
  const totalSOCSO = entries.reduce((sum, entry) => sum + entry.statutory_deductions.socso, 0);
  const totalEIS = entries.reduce((sum, entry) => sum + entry.statutory_deductions.eis, 0);
  const totalMTD = entries.reduce((sum, entry) => sum + entry.statutory_deductions.mtd, 0);

  if (entries.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Payroll Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <p>No payroll entries to display.</p>
            <p className="text-sm mt-2">Please complete the payroll calculation first.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payroll Preview & Adjustment</CardTitle>
        <p className="text-sm text-muted-foreground">
          Review payroll calculations and EPF contribution breakdown below.
        </p>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Basic Salary</TableHead>
                <TableHead>Commission</TableHead>
                <TableHead>Bonus</TableHead>
                <TableHead>Overtime</TableHead>
                <TableHead>Gross Pay</TableHead>
                <TableHead className="text-center">
                  <div className="flex flex-col">
                    <span className="font-semibold">EPF Employee</span>
                    <span className="text-xs text-muted-foreground">11%</span>
                  </div>
                </TableHead>
                <TableHead className="text-center">
                  <div className="flex flex-col">
                    <span className="font-semibold">EPF Employer</span>
                    <span className="text-xs text-muted-foreground">12%/13%</span>
                  </div>
                </TableHead>
                <TableHead className="text-center">SOCSO</TableHead>
                <TableHead className="text-center">EIS</TableHead>
                <TableHead className="text-center">MTD</TableHead>
                <TableHead>Net Pay</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const isEditing = editingEntry === entry.employee_id;
                const employeeData = employees.find(emp => emp.id === entry.employee_id);
                
                return (
                  <TableRow key={entry.employee_id}>
                    <TableCell className="font-medium">
                      <div>
                        <div>{entry.employee_name}</div>
                        <div className="text-sm text-gray-500">{entry.department}</div>
                        {entry.useEnhancedEpfForBonus && (
                          <div className="text-xs bg-yellow-100 text-yellow-800 px-1 rounded mt-1">
                            Enhanced EPF
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>RM {entry.basic_salary.toLocaleString()}</TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          type="number"
                          value={editValues.commission || 0}
                          onChange={(e) => setEditValues(prev => ({ ...prev, commission: parseFloat(e.target.value) || 0 }))}
                          className="w-20"
                        />
                      ) : (
                        `RM ${entry.commission.toLocaleString()}`
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          type="number"
                          value={editValues.bonus || 0}
                          onChange={(e) => setEditValues(prev => ({ ...prev, bonus: parseFloat(e.target.value) || 0 }))}
                          className="w-20"
                        />
                      ) : (
                        `RM ${entry.bonus.toLocaleString()}`
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          type="number"
                          value={editValues.overtime_amount || 0}
                          onChange={(e) => setEditValues(prev => ({ ...prev, overtime_amount: parseFloat(e.target.value) || 0 }))}
                          className="w-20"
                        />
                      ) : (
                        `RM ${entry.overtime_amount.toLocaleString()}`
                      )}
                    </TableCell>
                    <TableCell className="font-semibold">RM {entry.gross_pay.toLocaleString()}</TableCell>
                    <TableCell className="text-center">
                      <div className="bg-blue-50 p-2 rounded">
                        <div className="text-blue-600 font-medium">
                          RM {(entry.statutory_deductions.epf_employee || 0).toFixed(2)}
                        </div>
                        <div className="text-xs text-blue-500">
                          Employee Share
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="bg-green-50 p-2 rounded">
                        <div className="text-green-600 font-medium">
                          RM {(entry.statutory_deductions.epf_employer || 0).toFixed(2)}
                        </div>
                        <div className="text-xs text-green-500">
                          Employer Share
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">RM {entry.statutory_deductions.socso.toFixed(2)}</TableCell>
                    <TableCell className="text-center">RM {entry.statutory_deductions.eis.toFixed(2)}</TableCell>
                    <TableCell className="text-center">RM {entry.statutory_deductions.mtd.toFixed(2)}</TableCell>
                    <TableCell className="font-semibold text-green-600">RM {entry.net_pay.toLocaleString()}</TableCell>
                    <TableCell>
                      <div className="flex space-x-1">
                        {allowEditing && (
                          <>
                            {isEditing ? (
                              <>
                                <Button size="sm" onClick={handleSave}>
                                  <Save className="w-4 h-4" />
                                </Button>
                                <Button size="sm" variant="outline" onClick={handleCancel}>
                                  <X className="w-4 h-4" />
                                </Button>
                              </>
                            ) : (
                              <Button size="sm" variant="outline" onClick={() => handleEdit(entry)}>
                                <Edit2 className="w-4 h-4" />
                              </Button>
                            )}
                          </>
                        )}
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline">
                              <Info className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-3xl">
                            <DialogHeader>
                              <DialogTitle>Calculation Breakdown</DialogTitle>
                            </DialogHeader>
                            <PayrollCalculationBreakdown 
                              entry={entry} 
                              employeeData={employeeData}
                            />
                          </DialogContent>
                        </Dialog>
                        <CalculationExplanationPopover 
                          entry={entry} 
                          employeeData={employeeData}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Enhanced Summary Section with EPF Breakdown */}
        <div className="mt-6 space-y-4">
          <div className="text-lg font-semibold mb-3">Payroll Summary</div>
          
          {/* EPF Breakdown Highlight */}
          <div className="bg-gradient-to-r from-blue-50 to-green-50 p-4 rounded-lg border">
            <h3 className="font-semibold text-gray-800 mb-3">EPF Contribution Breakdown</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">RM {totalEPFEmployee.toFixed(2)}</div>
                <div className="text-sm text-blue-500">Employee Contribution</div>
                <div className="text-xs text-gray-500">Deducted from salary</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">RM {totalEPFEmployer.toFixed(2)}</div>
                <div className="text-sm text-green-500">Employer Contribution</div>
                <div className="text-xs text-gray-500">Company expense</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">RM {totalEPF.toFixed(2)}</div>
                <div className="text-sm text-purple-500">Total EPF</div>
                <div className="text-xs text-gray-500">Combined contribution</div>
              </div>
            </div>
          </div>

          {/* Other Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Total Employees</p>
              <p className="text-lg font-semibold">{entries.length}</p>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Total Gross Pay</p>
              <p className="text-lg font-semibold">RM {totalGrossPay.toLocaleString()}</p>
            </div>
            <div className="bg-orange-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Total SOCSO</p>
              <p className="text-lg font-semibold">RM {totalSOCSO.toFixed(2)}</p>
            </div>
            <div className="bg-yellow-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Total EIS</p>
              <p className="text-lg font-semibold">RM {totalEIS.toFixed(2)}</p>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Total MTD</p>
              <p className="text-lg font-semibold">RM {totalMTD.toFixed(2)}</p>
            </div>
            <div className="bg-red-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Total Net Pay</p>
              <p className="text-lg font-semibold">RM {totalNetPay.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
