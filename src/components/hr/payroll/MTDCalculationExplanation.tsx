import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calculator, User, Info, TrendingUp, Building } from "lucide-react";
import { PayrollEntry } from "@/types/payroll";

interface MTDCalculationExplanationProps {
  entry: PayrollEntry;
  employeeData?: any;
}

export const MTDCalculationExplanation = ({ entry, employeeData }: MTDCalculationExplanationProps) => {
  const mtdAmount = entry.statutory_deductions.mtd || 0;
  const grossPay = entry.gross_pay;
  const basicSalary = entry.basic_salary;
  const bonus = entry.bonus;
  const commission = entry.commission;
  const overtimeAmount = entry.overtime_amount;
  
  // Calculate estimated annual figures
  const estimatedAnnualBasic = basicSalary * 12;
  const estimatedAnnualGross = grossPay * 12;
  
  // Tax category information
  const taxCategory = employeeData?.tax_category || 'KA1';
  const childrenCount = employeeData?.children_count || 0;
  const residentStatus = employeeData?.resident_status || 'resident';
  
  // Tax reliefs (2025 rates)
  const getPersonalRelief = (category: string) => {
    switch (category) {
      case 'KA1': return 11000; // Single/Widow/Divorcee
      case 'KA2': return 15000; // Married (spouse not working)
      case 'KA3': return 11000; // Married (spouse working)
      default: return 11000;
    }
  };
  
  const personalRelief = getPersonalRelief(taxCategory);
  const childRelief = childrenCount * 2000; // RM2,000 per child
  const totalReliefs = personalRelief + childRelief;
  
  // Estimated EPF contribution for the year
  const estimatedAnnualEPF = (entry.statutory_deductions.epf_employee || 0) * 12;
  const epfDeductibleAmount = Math.min(estimatedAnnualEPF, 6000); // EPF cap is RM6,000
  
  // Estimated taxable income
  const estimatedTaxableIncome = Math.max(0, estimatedAnnualGross - totalReliefs - epfDeductibleAmount);
  
  // Tax brackets calculation (simplified for 2025)
  const calculateTax = (taxableIncome: number) => {
    if (taxableIncome <= 5000) return 0;
    if (taxableIncome <= 20000) return (taxableIncome - 5000) * 0.01;
    if (taxableIncome <= 35000) return 150 + (taxableIncome - 20000) * 0.03;
    if (taxableIncome <= 50000) return 600 + (taxableIncome - 35000) * 0.08;
    if (taxableIncome <= 70000) return 1800 + (taxableIncome - 50000) * 0.13;
    if (taxableIncome <= 100000) return 4400 + (taxableIncome - 70000) * 0.21;
    if (taxableIncome <= 250000) return 10700 + (taxableIncome - 100000) * 0.24;
    if (taxableIncome <= 400000) return 46700 + (taxableIncome - 250000) * 0.245;
    if (taxableIncome <= 600000) return 83425 + (taxableIncome - 400000) * 0.25;
    if (taxableIncome <= 1000000) return 133425 + (taxableIncome - 600000) * 0.26;
    return 237425 + (taxableIncome - 1000000) * 0.30;
  };
  
  const estimatedAnnualTax = residentStatus === 'non_resident' 
    ? estimatedAnnualGross * 0.30 // Flat 30% for non-residents
    : calculateTax(estimatedTaxableIncome);
  
  const currentMonth = new Date().getMonth() + 1;
  const remainingMonths = 12 - currentMonth + 1;
  const expectedMonthlyMTD = remainingMonths > 0 ? estimatedAnnualTax / remainingMonths : 0;
  
  // Determine tax bracket
  const getTaxBracket = (income: number) => {
    if (income <= 5000) return "0% (No tax)";
    if (income <= 20000) return "1%";
    if (income <= 35000) return "3%";
    if (income <= 50000) return "8%";
    if (income <= 70000) return "13%";
    if (income <= 100000) return "21%";
    if (income <= 250000) return "24%";
    if (income <= 400000) return "24.5%";
    if (income <= 600000) return "25%";
    if (income <= 1000000) return "26%";
    return "30%";
  };
  
  const currentTaxBracket = getTaxBracket(estimatedTaxableIncome);

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Calculator className="w-5 h-5" />
          Detailed MTD Calculation Explanation
        </CardTitle>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <User className="w-4 h-4" />
          {entry.employee_name}
          <Badge variant="outline">{taxCategory}</Badge>
          <Badge variant="secondary">{residentStatus}</Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Current Month Summary */}
        <div className="grid grid-cols-2 gap-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div>
            <p className="text-sm font-medium text-blue-900">Current Month MTD</p>
            <p className="text-2xl font-bold text-blue-900">RM {mtdAmount.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-blue-900">Current Month Gross</p>
            <p className="text-xl font-semibold text-blue-900">RM {grossPay.toLocaleString()}</p>
          </div>
        </div>

        <Separator />

        {/* Non-Resident Special Case */}
        {residentStatus === 'non_resident' && (
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <h4 className="font-semibold text-orange-800 mb-2 flex items-center gap-2">
              <Building className="w-4 h-4" />
              Non-Resident Tax Calculation
            </h4>
            <div className="space-y-2 text-sm">
              <p className="text-orange-700">
                <strong>Flat Rate:</strong> 30% on gross income (no reliefs or deductions)
              </p>
              <p className="text-orange-700">
                <strong>Monthly Tax:</strong> RM {grossPay.toLocaleString()} × 30% = RM {(grossPay * 0.30).toFixed(2)}
              </p>
              <p className="text-orange-700">
                <strong>Estimated Annual Tax:</strong> RM {estimatedAnnualTax.toLocaleString()}
              </p>
            </div>
          </div>
        )}

        {/* Resident Tax Calculation */}
        {residentStatus === 'resident' && (
          <>
            {/* Income Breakdown */}
            <div className="space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Annual Income Estimation
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 border rounded-lg">
                  <p className="text-xs text-muted-foreground">Basic Salary</p>
                  <p className="font-semibold">RM {basicSalary.toLocaleString()}/month</p>
                  <p className="text-xs">RM {estimatedAnnualBasic.toLocaleString()}/year</p>
                </div>
                {bonus > 0 && (
                  <div className="p-3 border rounded-lg">
                    <p className="text-xs text-muted-foreground">Bonus</p>
                    <p className="font-semibold">RM {bonus.toLocaleString()}</p>
                  </div>
                )}
                {commission > 0 && (
                  <div className="p-3 border rounded-lg">
                    <p className="text-xs text-muted-foreground">Commission</p>
                    <p className="font-semibold">RM {commission.toLocaleString()}</p>
                  </div>
                )}
                {overtimeAmount > 0 && (
                  <div className="p-3 border rounded-lg">
                    <p className="text-xs text-muted-foreground">Overtime</p>
                    <p className="font-semibold">RM {overtimeAmount.toLocaleString()}</p>
                  </div>
                )}
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-blue-600">Estimated Annual Gross</p>
                  <p className="font-bold text-blue-800">RM {estimatedAnnualGross.toLocaleString()}</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Tax Reliefs and Deductions */}
            <div className="space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <Info className="w-4 h-4" />
                Tax Reliefs & Deductions (2025)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm font-medium text-green-800">Personal Relief</p>
                  <p className="text-lg font-bold text-green-900">RM {personalRelief.toLocaleString()}</p>
                  <p className="text-xs text-green-700">{taxCategory} Category</p>
                </div>
                
                {childrenCount > 0 && (
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <p className="text-sm font-medium text-purple-800">Child Relief</p>
                    <p className="text-lg font-bold text-purple-900">RM {childRelief.toLocaleString()}</p>
                    <p className="text-xs text-purple-700">{childrenCount} children × RM2,000</p>
                  </div>
                )}
                
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm font-medium text-yellow-800">EPF Deduction</p>
                  <p className="text-lg font-bold text-yellow-900">RM {epfDeductibleAmount.toLocaleString()}</p>
                  <p className="text-xs text-yellow-700">Capped at RM6,000</p>
                </div>
              </div>
              
              <div className="p-3 bg-gray-50 border rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Total Reliefs & Deductions</span>
                  <span className="font-bold">RM {(totalReliefs + epfDeductibleAmount).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Taxable Income and Tax Calculation */}
            <div className="space-y-3">
              <h4 className="font-semibold">Tax Calculation</h4>
              <div className="p-4 border-2 border-primary/20 rounded-lg">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Estimated Annual Gross Income</span>
                    <span>RM {estimatedAnnualGross.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Less: Total Reliefs & Deductions</span>
                    <span>-RM {(totalReliefs + epfDeductibleAmount).toLocaleString()}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Estimated Taxable Income</span>
                    <span>RM {estimatedTaxableIncome.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Tax Bracket</span>
                    <span>{currentTaxBracket}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Estimated Annual Tax</span>
                    <span>RM {estimatedAnnualTax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-blue-600">
                    <span>Expected Monthly MTD</span>
                    <span>RM {expectedMonthlyMTD.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* MTD Calculation Notes */}
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <h5 className="font-medium text-amber-800 mb-2">Important Notes</h5>
              <ul className="text-sm text-amber-700 space-y-1">
                <li>• MTD calculations are estimates based on current salary and reliefs</li>
                <li>• Actual tax may vary based on total annual income and additional reliefs</li>
                <li>• EPF contributions are deductible up to RM6,000 per year</li>
                <li>• Tax reliefs are based on 2025 LHDN rates</li>
                <li>• Additional deductions (medical, insurance, etc.) not included in this calculation</li>
                {remainingMonths <= 0 && <li>• Year-end adjustment may be required</li>}
              </ul>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};