
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator, Info } from "lucide-react";

interface CalculationExplanationPopoverProps {
  entry: {
    employee_name: string;
    basic_salary: number;
    commission: number;
    bonus: number;
    overtime_amount: number;
    allowances: { [key: string]: number };
    statutory_deductions: {
      epf: number;
      socso: number;
      eis: number;
      hrdc: number;
      mtd: number;
    };
    gross_pay: number;
    net_pay: number;
  };
}

export const CalculationExplanationPopover = ({ entry }: CalculationExplanationPopoverProps) => {
  const [open, setOpen] = useState(false);

  const totalAllowances = Object.values(entry.allowances).reduce((sum, amount) => sum + (amount || 0), 0);
  const totalStatutoryDeductions = Object.values(entry.statutory_deductions).reduce((sum, amount) => sum + (amount || 0), 0);

  // Calculate EPF details
  const epfableWage = Math.min(entry.gross_pay, 5000);
  const epfRate = 11;
  
  // Calculate EIS details
  const eisableWage = Math.min(entry.gross_pay, 4000);
  const eisRate = 0.2;
  
  // Determine SOCSO applicability
  const socsoApplicable = entry.gross_pay <= 4000;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="h-auto p-1 text-blue-600 hover:text-blue-800">
          <Info className="w-4 h-4 mr-1" />
          View Calculation
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[420px]" align="start">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <Calculator className="w-5 h-5 mr-2" />
              Malaysian Payroll Calculation - {entry.employee_name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Gross Pay Calculation */}
            <div className="space-y-2">
              <h4 className="font-semibold text-green-700">Gross Pay Calculation:</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Basic Salary:</span>
                  <span>RM {entry.basic_salary.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Commission:</span>
                  <span>RM {entry.commission.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Bonus:</span>
                  <span>RM {entry.bonus.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Overtime:</span>
                  <span>RM {entry.overtime_amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Allowances:</span>
                  <span>RM {totalAllowances.toLocaleString()}</span>
                </div>
                <div className="border-t pt-1 flex justify-between font-semibold">
                  <span>Gross Pay:</span>
                  <span>RM {entry.gross_pay.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Statutory Deductions with Details */}
            <div className="space-y-2">
              <h4 className="font-semibold text-red-700">Statutory Deductions (Malaysian Rates 2024):</h4>
              <div className="space-y-1 text-sm">
                <div className="bg-blue-50 p-2 rounded">
                  <div className="flex justify-between font-medium">
                    <span>EPF (Employee 11%):</span>
                    <span>RM {entry.statutory_deductions.epf.toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    EPFable wage: RM {epfableWage.toLocaleString()} (max RM5,000)
                    <br />Calculation: RM {epfableWage.toLocaleString()} × {epfRate}%
                  </div>
                </div>
                
                <div className="bg-orange-50 p-2 rounded">
                  <div className="flex justify-between font-medium">
                    <span>SOCSO (Employee):</span>
                    <span>RM {entry.statutory_deductions.socso.toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {socsoApplicable 
                      ? `Tiered rate based on wage bracket (≤ RM4,000)`
                      : 'Not applicable (wage > RM4,000)'
                    }
                  </div>
                </div>
                
                <div className="bg-green-50 p-2 rounded">
                  <div className="flex justify-between font-medium">
                    <span>EIS (Employee 0.2%):</span>
                    <span>RM {entry.statutory_deductions.eis.toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    EISable wage: RM {eisableWage.toLocaleString()} (max RM4,000)
                    <br />Calculation: RM {eisableWage.toLocaleString()} × {eisRate}%
                  </div>
                </div>
                
                <div className="bg-purple-50 p-2 rounded">
                  <div className="flex justify-between font-medium">
                    <span>HRDC (1%):</span>
                    <span>RM {entry.statutory_deductions.hrdc.toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    Human Resource Development Fund
                    <br />Calculation: RM {entry.gross_pay.toLocaleString()} × 1%
                  </div>
                </div>
                
                <div className="bg-yellow-50 p-2 rounded">
                  <div className="flex justify-between font-medium">
                    <span>MTD (Tax):</span>
                    <span>RM {entry.statutory_deductions.mtd.toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    Monthly Tax Deduction (Progressive rates)
                    <br />Annual projection with RM12,000 personal relief
                  </div>
                </div>
                
                <div className="border-t pt-1 flex justify-between font-semibold">
                  <span>Total Statutory Deductions:</span>
                  <span>RM {totalStatutoryDeductions.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Net Pay */}
            <div className="border-t pt-2">
              <div className="flex justify-between font-bold text-lg text-green-600">
                <span>Net Pay:</span>
                <span>RM {entry.net_pay.toLocaleString()}</span>
              </div>
            </div>

            {/* Calculation Notes */}
            <div className="bg-gray-50 p-3 rounded text-xs">
              <p className="font-semibold mb-1">Malaysian Statutory Compliance 2024:</p>
              <ul className="space-y-1 text-gray-600">
                <li>• EPF: 11% employee, 12% employer (KWSP Act)</li>
                <li>• EIS: 0.2% each employee & employer (PERKESO Act 800)</li>
                <li>• SOCSO: Tiered rates for wages ≤ RM4,000 (PERKESO Act 4)</li>
                <li>• HRDC: 1% employer contribution (HRDF Act)</li>
                <li>• MTD: Progressive tax rates with reliefs (LHDN)</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
};
