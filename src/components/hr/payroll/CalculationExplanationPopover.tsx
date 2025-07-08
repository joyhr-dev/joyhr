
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

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="h-auto p-1 text-blue-600 hover:text-blue-800">
          <Info className="w-4 h-4 mr-1" />
          View Calculation
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96" align="start">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <Calculator className="w-5 h-5 mr-2" />
              Calculation Breakdown - {entry.employee_name}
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

            {/* Statutory Deductions */}
            <div className="space-y-2">
              <h4 className="font-semibold text-red-700">Statutory Deductions:</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>EPF (11%):</span>
                  <span>RM {entry.statutory_deductions.epf.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>SOCSO:</span>
                  <span>RM {entry.statutory_deductions.socso.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>EIS (0.2%):</span>
                  <span>RM {entry.statutory_deductions.eis.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>HRDC (1%):</span>
                  <span>RM {entry.statutory_deductions.hrdc.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>MTD (Tax):</span>
                  <span>RM {entry.statutory_deductions.mtd.toFixed(2)}</span>
                </div>
                <div className="border-t pt-1 flex justify-between font-semibold">
                  <span>Total Deductions:</span>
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

            {/* Updated Calculation Notes */}
            <div className="bg-gray-50 p-3 rounded text-xs">
              <p className="font-semibold mb-1">Malaysian Statutory Rates 2024:</p>
              <ul className="space-y-1 text-gray-600">
                <li>• EPF: 11% employee (max RM5,000 salary)</li>
                <li>• EIS: 0.2% employee (max RM4,000 salary)</li>
                <li>• SOCSO: Tiered rates (wages ≤ RM4,000)</li>
                <li>• HRDC: 1% of gross pay</li>
                <li>• MTD: Progressive rates with RM12,000 relief</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
};
