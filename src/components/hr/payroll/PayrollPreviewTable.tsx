import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Info } from "lucide-react";
import { PayrollEntry } from "@/types/payroll";
import { CalculationExplanationPopover } from "./CalculationExplanationPopover";
import { PayrollCalculationBreakdown } from "./PayrollCalculationBreakdown";
import { MTDCalculationExplanation } from "./MTDCalculationExplanation";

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
  console.log('🔍 Sample entry MTD values:', entries.slice(0, 3).map(entry => ({
    employee: entry.employee_name,
    mtd: entry.statutory_deductions.mtd,
    has_python_response: !!entry.python_response,
            python_mtd_final: entry.python_response?.final_mtd
  })));
  console.log('🔒 Editing disabled during preview stage for data integrity');

  // Calculate totals
  const totalGrossPay = entries.reduce((sum, entry) => sum + entry.gross_pay, 0);
  const totalNetPay = entries.reduce((sum, entry) => sum + entry.net_pay, 0);
  const totalAdditionalIncome = entries.reduce((sum, entry) => {
    const newAdditionalIncome = entry.additional_income?.reduce((itemSum, item) => itemSum + item.amount, 0) || 0;
    const legacyAdditionalIncome = (entry.bonus || 0) + (entry.commission || 0);
    return sum + newAdditionalIncome + legacyAdditionalIncome;
  }, 0);
  const totalEPFEmployee = entries.reduce((sum, entry) => sum + (entry.statutory_deductions.epf_employee || 0), 0);
  const totalEPFEmployer = entries.reduce((sum, entry) => sum + (entry.statutory_deductions.epf_employer || 0), 0);
  const totalEPF = entries.reduce((sum, entry) => sum + entry.statutory_deductions.epf, 0);
  const totalSOCSOEmployee = entries.reduce((sum, entry) => sum + (entry.statutory_deductions.socso_employee || 0), 0);
  const totalSOCSOEmployer = entries.reduce((sum, entry) => sum + (entry.statutory_deductions.socso_employer || 0), 0);
  const totalSOCSO = entries.reduce((sum, entry) => sum + entry.statutory_deductions.socso, 0);
  const totalEISEmployee = entries.reduce((sum, entry) => sum + (entry.statutory_deductions.eis_employee || 0), 0);
  const totalEISEmployer = entries.reduce((sum, entry) => sum + (entry.statutory_deductions.eis_employer || 0), 0);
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
          Review payroll calculations with detailed statutory contributions breakdown. Values are finalized and cannot be edited at this stage.
        </p>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Basic Salary</TableHead>
                <TableHead>Additional Income</TableHead>
                <TableHead>Overtime</TableHead>
                <TableHead>Gross Pay</TableHead>
                <TableHead className="text-center">
                  <div className="flex flex-col">
                    <span className="font-semibold">EPF</span>
                    <span className="text-xs text-muted-foreground">Emp | Empr</span>
                  </div>
                </TableHead>
                <TableHead className="text-center">
                  <div className="flex flex-col">
                    <span className="font-semibold">SOCSO</span>
                    <span className="text-xs text-muted-foreground">Emp | Empr</span>
                  </div>
                </TableHead>
                <TableHead className="text-center">
                  <div className="flex flex-col">
                    <span className="font-semibold">EIS</span>
                    <span className="text-xs text-muted-foreground">Emp | Empr</span>
                  </div>
                </TableHead>
                <TableHead className="text-center">MTD</TableHead>
                <TableHead>Net Pay</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const employeeData = employees.find(emp => emp.id === entry.employee_id);
                
                // Calculate total additional income
                const totalAdditionalIncome = entry.additional_income?.reduce((sum, item) => sum + item.amount, 0) || 0;
                const legacyAdditionalIncome = (entry.bonus || 0) + (entry.commission || 0);
                const combinedAdditionalIncome = totalAdditionalIncome + legacyAdditionalIncome;
                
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
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">RM {combinedAdditionalIncome.toLocaleString()}</div>
                        {entry.additional_income && entry.additional_income.length > 0 && (
                          <div className="text-xs space-y-1">
                            {entry.additional_income.map((item, index) => (
                              <div key={index} className="flex justify-between">
                                <span className="text-gray-600">{item.type}:</span>
                                <span className="font-medium">RM {item.amount.toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {(entry.bonus > 0 || entry.commission > 0) && (
                          <div className="text-xs text-yellow-600 border-t pt-1">
                            Legacy: RM {legacyAdditionalIncome.toFixed(2)}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>RM {entry.overtime_amount.toLocaleString()}</TableCell>
                    <TableCell className="font-semibold">RM {entry.gross_pay.toLocaleString()}</TableCell>
                    
                    {/* EPF Column with Employee/Employer breakdown */}
                    <TableCell className="text-center">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-blue-600">RM {(entry.statutory_deductions.epf_employee || 0).toFixed(2)}</span>
                          <span className="text-green-600">RM {(entry.statutory_deductions.epf_employer || 0).toFixed(2)}</span>
                        </div>
                        <div className="text-xs font-medium border-t pt-1">
                          Total: RM {entry.statutory_deductions.epf.toFixed(2)}
                        </div>
                        {entry.useEnhancedEpfForBonus && (
                          <div className="text-xs text-yellow-600">(Enhanced 13%)</div>
                        )}
                      </div>
                    </TableCell>
                    
                    {/* SOCSO Column with Employee/Employer breakdown */}
                    <TableCell className="text-center">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-blue-600">RM {(entry.statutory_deductions.socso_employee || 0).toFixed(2)}</span>
                          <span className="text-green-600">RM {(entry.statutory_deductions.socso_employer || 0).toFixed(2)}</span>
                        </div>
                        <div className="text-xs font-medium border-t pt-1">
                          Total: RM {entry.statutory_deductions.socso.toFixed(2)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {employeeData?.date_of_birth && new Date().getFullYear() - new Date(employeeData.date_of_birth).getFullYear() >= 60 ? 'Cat 2' : 'Cat 1'}
                        </div>
                      </div>
                    </TableCell>
                    
                    {/* EIS Column with Employee/Employer breakdown */}
                    <TableCell className="text-center">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-blue-600">RM {(entry.statutory_deductions.eis_employee || 0).toFixed(2)}</span>
                          <span className="text-green-600">RM {(entry.statutory_deductions.eis_employer || 0).toFixed(2)}</span>
                        </div>
                        <div className="text-xs font-medium border-t pt-1">
                          Total: RM {entry.statutory_deductions.eis.toFixed(2)}
                        </div>
                        <div className="text-xs text-gray-500">All Ages</div>
                      </div>
                    </TableCell>
                    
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
                              <DialogTitle>EPF Calculation Breakdown</DialogTitle>
                            </DialogHeader>
                            <PayrollCalculationBreakdown 
                              entry={entry} 
                              employeeData={employeeData}
                            />
                          </DialogContent>
                        </Dialog>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="secondary">
                              MTD Details
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>MTD Calculation Explanation</DialogTitle>
                            </DialogHeader>
                            <MTDCalculationExplanation 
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

        {/* Enhanced Summary Section with Detailed Statutory Breakdown */}
        <div className="mt-6 space-y-4">
          <div className="text-lg font-semibold mb-3">Payroll Summary with Statutory Breakdown</div>
          
          {/* Statutory Contributions Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* EPF Breakdown */}
            <div className="bg-gradient-to-r from-blue-50 to-green-50 p-4 rounded-lg border">
              <h3 className="font-semibold text-gray-800 mb-3">EPF Contributions</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-blue-600">Employee (11%)</span>
                  <span className="font-medium">RM {totalEPFEmployee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-green-600">Employer (12%/13%)</span>
                  <span className="font-medium">RM {totalEPFEmployer.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t pt-2 font-semibold">
                  <span>Total EPF</span>
                  <span>RM {totalEPF.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* SOCSO Breakdown */}
            <div className="bg-gradient-to-r from-orange-50 to-red-50 p-4 rounded-lg border">
              <h3 className="font-semibold text-gray-800 mb-3">SOCSO Contributions</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-blue-600">Employee</span>
                  <span className="font-medium">RM {totalSOCSOEmployee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-green-600">Employer</span>
                  <span className="font-medium">RM {totalSOCSOEmployer.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t pt-2 font-semibold">
                  <span>Total SOCSO</span>
                  <span>RM {totalSOCSO.toFixed(2)}</span>
                </div>
              </div>
              <div className="text-xs text-gray-500 mt-2">Age-based categories</div>
            </div>

            {/* EIS Breakdown */}
            <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-4 rounded-lg border">
              <h3 className="font-semibold text-gray-800 mb-3">EIS Contributions</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-blue-600">Employee (0.2%)</span>
                  <span className="font-medium">RM {totalEISEmployee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-green-600">Employer (0.2%)</span>
                  <span className="font-medium">RM {totalEISEmployer.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t pt-2 font-semibold">
                  <span>Total EIS</span>
                  <span>RM {totalEIS.toFixed(2)}</span>
                </div>
              </div>
              <div className="text-xs text-gray-500 mt-2">Applies to all ages</div>
            </div>
          </div>

          {/* Other Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Total Employees</p>
              <p className="text-lg font-semibold">{entries.length}</p>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Total Gross Pay</p>
              <p className="text-lg font-semibold">RM {totalGrossPay.toLocaleString()}</p>
            </div>
            <div className="bg-yellow-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Additional Income</p>
              <p className="text-lg font-semibold">RM {totalAdditionalIncome.toLocaleString()}</p>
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
