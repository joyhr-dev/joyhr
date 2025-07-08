
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calculator, Edit, Save, X } from "lucide-react";
import { CalculationExplanationPopover } from "./CalculationExplanationPopover";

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

  const calculateCorrectDeductions = (grossPay: number) => {
    // EPF calculation (employee contribution 11%)
    const epf = Math.min(grossPay * 0.11, 5000 * 0.11);

    // SOCSO calculation (simplified tiered system)
    let socso = 0;
    if (grossPay <= 4000) {
      if (grossPay <= 30) socso = 0.10;
      else if (grossPay <= 50) socso = 0.15;
      else if (grossPay <= 70) socso = 0.20;
      else if (grossPay <= 100) socso = 0.30;
      else if (grossPay <= 140) socso = 0.40;
      else if (grossPay <= 200) socso = 0.60;
      else if (grossPay <= 300) socso = 0.85;
      else if (grossPay <= 400) socso = 1.10;
      else if (grossPay <= 500) socso = 1.40;
      else socso = Math.min(grossPay * 0.005, 19.75);
    }

    // EIS calculation (0.2% employee contribution)
    const eis = Math.min(grossPay * 0.002, 4000 * 0.002);

    // HRDC calculation (1%)
    const hrdc = grossPay * 0.01;

    // Simplified MTD calculation (progressive tax)
    let mtd = 0;
    const annualIncome = grossPay * 12;
    const reliefs = 12000; // Basic personal relief
    const chargeableIncome = Math.max(0, annualIncome - reliefs);
    
    if (chargeableIncome > 0) {
      // Simplified progressive tax calculation
      if (chargeableIncome <= 5000) mtd = 0;
      else if (chargeableIncome <= 20000) mtd = (chargeableIncome - 5000) * 0.01;
      else if (chargeableIncome <= 35000) mtd = 150 + (chargeableIncome - 20000) * 0.03;
      else if (chargeableIncome <= 50000) mtd = 600 + (chargeableIncome - 35000) * 0.08;
      else if (chargeableIncome <= 70000) mtd = 1800 + (chargeableIncome - 50000) * 0.13;
      else if (chargeableIncome <= 100000) mtd = 4400 + (chargeableIncome - 70000) * 0.21;
      else mtd = 10700 + (chargeableIncome - 100000) * 0.24;
      
      mtd = mtd / 12; // Monthly MTD
    }

    return { epf, socso, eis, hrdc, mtd };
  };

  const handleEditStart = (entry: PayrollEntry) => {
    setEditingEntry(entry.employee_id);
    setEditValues(entry);
  };

  const handleEditSave = () => {
    if (!editingEntry || !editValues) return;

    const updatedEntries = entries.map(entry => {
      if (entry.employee_id === editingEntry) {
        // Calculate new gross pay
        const totalAllowances = Object.values(editValues.allowances || {}).reduce((sum, val) => sum + (val || 0), 0);
        const gross_pay = (editValues.basic_salary || 0) + 
          (editValues.commission || 0) + 
          (editValues.bonus || 0) + 
          (editValues.overtime_amount || 0) + 
          totalAllowances;

        // Calculate correct statutory deductions
        const correctDeductions = calculateCorrectDeductions(gross_pay);
        
        // Use edited statutory deductions if provided, otherwise use calculated ones
        const statutory_deductions = {
          epf: editValues.statutory_deductions?.epf ?? correctDeductions.epf,
          socso: editValues.statutory_deductions?.socso ?? correctDeductions.socso,
          eis: editValues.statutory_deductions?.eis ?? correctDeductions.eis,
          hrdc: editValues.statutory_deductions?.hrdc ?? correctDeductions.hrdc,
          mtd: editValues.statutory_deductions?.mtd ?? correctDeductions.mtd,
        };

        const totalStatutory = Object.values(statutory_deductions).reduce((sum, val) => sum + val, 0);
        const totalOtherDeductions = Object.values(editValues.deductions || {}).reduce((sum, val) => sum + (val || 0), 0);
        const net_pay = gross_pay - totalStatutory - totalOtherDeductions;

        return {
          ...entry,
          ...editValues,
          statutory_deductions,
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

  const handleStatutoryDeductionChange = (field: keyof PayrollEntry['statutory_deductions'], value: number) => {
    setEditValues(prev => ({
      ...prev,
      statutory_deductions: {
        ...prev.statutory_deductions,
        [field]: value
      }
    }));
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
          Review and adjust payroll calculations before processing. Click "View Calculation" to see detailed breakdown.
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
                <TableHead>Calculation</TableHead>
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
                      {isEditing ? (
                        <Input
                          type="number"
                          step="0.01"
                          value={editValues.statutory_deductions?.epf || 0}
                          onChange={(e) => handleStatutoryDeductionChange('epf', parseFloat(e.target.value) || 0)}
                          className="w-20 text-right"
                        />
                      ) : (
                        `RM ${entry.statutory_deductions.epf.toFixed(2)}`
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {isEditing ? (
                        <Input
                          type="number"
                          step="0.01"
                          value={editValues.statutory_deductions?.socso || 0}
                          onChange={(e) => handleStatutoryDeductionChange('socso', parseFloat(e.target.value) || 0)}
                          className="w-20 text-right"
                        />
                      ) : (
                        `RM ${entry.statutory_deductions.socso.toFixed(2)}`
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {isEditing ? (
                        <Input
                          type="number"
                          step="0.01"
                          value={editValues.statutory_deductions?.eis || 0}
                          onChange={(e) => handleStatutoryDeductionChange('eis', parseFloat(e.target.value) || 0)}
                          className="w-20 text-right"
                        />
                      ) : (
                        `RM ${entry.statutory_deductions.eis.toFixed(2)}`
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {isEditing ? (
                        <Input
                          type="number"
                          step="0.01"
                          value={editValues.statutory_deductions?.mtd || 0}
                          onChange={(e) => handleStatutoryDeductionChange('mtd', parseFloat(e.target.value) || 0)}
                          className="w-20 text-right"
                        />
                      ) : (
                        `RM ${entry.statutory_deductions.mtd.toFixed(2)}`
                      )}
                    </TableCell>
                    <TableCell className="text-right font-bold text-green-600">
                      RM {entry.net_pay.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <CalculationExplanationPopover entry={entry} />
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
