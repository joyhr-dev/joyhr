import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Info } from "lucide-react";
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
  console.log('🔍 PayrollPreviewTable rendered with:', entries.length, 'entries');
  console.log('🔒 Editing disabled during preview stage for data integrity');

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
        <CardTitle>Payroll Preview & Review</CardTitle>
        <p className="text-sm text-muted-foreground">
          Review payroll calculations and EPF contribution breakdown below. Values are finalized and cannot be edited at this stage.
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
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const employeeData = employees.find(emp => emp.id === entry.employee_id);
                
                return (
                  <TableRow key={entry.employee_id}>
                    <TableCell className="font-medium">
                      <div>
                        <div>{entry.employee_name}</div>
                        <div className="text-sm text-gray-500">{entry.department}</div>
                        {entry.useEnhancedEpfForBonus && (
                          <div className="text-xs bg-yellow-100 text-yellow-800 px-1 rounded mt-1">
                            Enhanced EPF Applied
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>RM {entry.basic_salary.toLocaleString()}</TableCell>
                    <TableCell>RM {entry.commission.toLocaleString()}</TableCell>
                    <TableCell>RM {entry.bonus.toLocaleString()}</TableCell>
                    <TableCell>RM {entry.overtime_amount.toLocaleString()}</TableCell>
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
                          {entry.useEnhancedEpfForBonus && (
                            <div className="text-xs text-yellow-600">(Enhanced 13%)</div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">RM {entry.statutory_deductions.socso.toFixed(2)}</TableCell>
                    <TableCell className="text-center">RM {entry.statutory_deductions.eis.toFixed(2)}</TableCell>
                    <TableCell className="text-center">RM {entry.statutory_deductions.mtd.toFixed(2)}</TableCell>
                    <TableCell className="font-semibold text-green-600">RM {entry.net_pay.toLocaleString()}</TableCell>
                    <TableCell>
                      <div className="flex space-x-1">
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
            <h3 className="font-semibold text-gray-800 mb-3">EPF Contribution Breakdown (Table-Based Calculations)</h3>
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
            <div className="mt-2 text-xs text-gray-600">
              * Enhanced EPF (13%) applied where eligible (Category A & C only, excludes Malaysian above 60)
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
              <p className="text-xs text-gray-500">Table-based</p>
            </div>
            <div className="bg-yellow-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Total EIS</p>
              <p className="text-lg font-semibold">RM {totalEIS.toFixed(2)}</p>
              <p className="text-xs text-gray-500">Table-based</p>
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
