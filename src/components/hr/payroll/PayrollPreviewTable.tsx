
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calculator, Edit, Save, X } from "lucide-react";

interface PayrollEntry {
  employee_id: string;
  employee_name: string;
  department: string;
  basic_salary: number;
  commission: number;
  bonus: number;
  overtime_amount: number;
  allowances: { [key: string]: number };
  deductions: { [key: string]: number };
  statutory_deductions: {
    epf: number;
    socso: number;
    eis: number;
    hrdc: number;
    mtd: number;
  };
  gross_pay: number;
  net_pay: number;
}

interface PayrollPreviewTableProps {
  entries: PayrollEntry[];
  onEntriesUpdate: (entries: PayrollEntry[]) => void;
  allowEditing?: boolean;
}

export const PayrollPreviewTable = ({ 
  entries, 
  onEntriesUpdate, 
  allowEditing = true 
}: PayrollPreviewTableProps) => {
  const [editingEntry, setEditingEntry] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<PayrollEntry>>({});

  const handleEditStart = (entry: PayrollEntry) => {
    setEditingEntry(entry.employee_id);
    setEditValues(entry);
  };

  const handleEditSave = () => {
    if (!editingEntry || !editValues) return;

    const updatedEntries = entries.map(entry => {
      if (entry.employee_id === editingEntry) {
        // Recalculate gross and net pay
        const gross_pay = (editValues.basic_salary || 0) + 
          (editValues.commission || 0) + 
          (editValues.bonus || 0) + 
          (editValues.overtime_amount || 0);
        
        const totalStatutory = Object.values(entry.statutory_deductions).reduce((sum, val) => sum + val, 0);
        const net_pay = gross_pay - totalStatutory;

        return {
          ...entry,
          ...editValues,
          gross_pay,
          net_pay
        };
      }
      return entry;
    });

    onEntriesUpdate(updatedEntries);
    setEditingEntry(null);
    setEditValues({});
  };

  const handleEditCancel = () => {
    setEditingEntry(null);
    setEditValues({});
  };

  const totalGrossPay = entries.reduce((sum, entry) => sum + entry.gross_pay, 0);
  const totalNetPay = entries.reduce((sum, entry) => sum + entry.net_pay, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calculator className="w-5 h-5 text-green-600" />
            <span>Payroll Preview</span>
            <Badge variant="secondary">{entries.length} employees</Badge>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600">Total Net Pay</div>
            <div className="text-lg font-bold text-green-600">
              RM {totalNetPay.toLocaleString('en-MY', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </CardTitle>
        <CardDescription>
          Review and adjust payroll calculations before processing
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Department</TableHead>
                <TableHead className="text-right">Basic Salary</TableHead>
                <TableHead className="text-right">Commission</TableHead>
                <TableHead className="text-right">Bonus</TableHead>
                <TableHead className="text-right">Overtime</TableHead>
                <TableHead className="text-right">Gross Pay</TableHead>
                <TableHead className="text-right">EPF</TableHead>
                <TableHead className="text-right">SOCSO</TableHead>
                <TableHead className="text-right">EIS</TableHead>
                <TableHead className="text-right">MTD</TableHead>
                <TableHead className="text-right">Net Pay</TableHead>
                {allowEditing && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const isEditing = editingEntry === entry.employee_id;
                
                return (
                  <TableRow key={entry.employee_id}>
                    <TableCell className="font-medium">
                      <div>
                        <div>{entry.employee_name}</div>
                        <div className="text-sm text-gray-500">{entry.employee_id}</div>
                      </div>
                    </TableCell>
                    <TableCell>{entry.department}</TableCell>
                    <TableCell className="text-right">
                      {isEditing ? (
                        <Input
                          type="number"
                          value={editValues.basic_salary || 0}
                          onChange={(e) => setEditValues({...editValues, basic_salary: parseFloat(e.target.value) || 0})}
                          className="w-24 text-right"
                        />
                      ) : (
                        `RM ${entry.basic_salary.toLocaleString()}`
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {isEditing ? (
                        <Input
                          type="number"
                          value={editValues.commission || 0}
                          onChange={(e) => setEditValues({...editValues, commission: parseFloat(e.target.value) || 0})}
                          className="w-24 text-right"
                        />
                      ) : (
                        `RM ${entry.commission.toLocaleString()}`
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {isEditing ? (
                        <Input
                          type="number"
                          value={editValues.bonus || 0}
                          onChange={(e) => setEditValues({...editValues, bonus: parseFloat(e.target.value) || 0})}
                          className="w-24 text-right"
                        />
                      ) : (
                        `RM ${entry.bonus.toLocaleString()}`
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {isEditing ? (
                        <Input
                          type="number"
                          value={editValues.overtime_amount || 0}
                          onChange={(e) => setEditValues({...editValues, overtime_amount: parseFloat(e.target.value) || 0})}
                          className="w-24 text-right"
                        />
                      ) : (
                        `RM ${entry.overtime_amount.toLocaleString()}`
                      )}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      RM {entry.gross_pay.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      RM {entry.statutory_deductions.epf.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      RM {entry.statutory_deductions.socso.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      RM {entry.statutory_deductions.eis.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      RM {entry.statutory_deductions.mtd.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-bold text-green-600">
                      RM {entry.net_pay.toLocaleString()}
                    </TableCell>
                    {allowEditing && (
                      <TableCell>
                        {isEditing ? (
                          <div className="flex space-x-1">
                            <Button size="sm" variant="outline" onClick={handleEditSave}>
                              <Save className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={handleEditCancel}>
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        ) : (
                          <Button size="sm" variant="outline" onClick={() => handleEditStart(entry)}>
                            <Edit className="w-3 h-3" />
                          </Button>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Summary */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-sm text-gray-600">Total Employees</div>
              <div className="text-lg font-bold">{entries.length}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Total Basic Salary</div>
              <div className="text-lg font-bold">
                RM {entries.reduce((sum, entry) => sum + entry.basic_salary, 0).toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Total Gross Pay</div>
              <div className="text-lg font-bold">
                RM {totalGrossPay.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Total Net Pay</div>
              <div className="text-lg font-bold text-green-600">
                RM {totalNetPay.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
