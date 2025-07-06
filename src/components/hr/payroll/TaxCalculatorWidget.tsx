
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Calculator, FileText, AlertTriangle, CheckCircle } from "lucide-react";
import { calculateMTDPCB, formatCurrency, validateEmployeeTaxData } from "@/utils/mtd-pcb-calculator";
import { EmployeeTaxData, TaxCalculationResult } from "@/types/payroll-tax";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface TaxCalculatorWidgetProps {
  user: User;
}

export const TaxCalculatorWidget = ({ user }: TaxCalculatorWidgetProps) => {
  const [employeeData, setEmployeeData] = useState<EmployeeTaxData>({
    employeeId: "",
    fullName: "",
    residencyStatus: "resident",
    basicSalary: 0,
    allowances: {},
    reliefs: {
      personal: 12000, // Default 2025 personal relief
    }
  });
  
  const [calculationResult, setCalculationResult] = useState<TaxCalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const { toast } = useToast();

  const handleCalculate = async () => {
    setIsCalculating(true);
    
    try {
      // Validate employee data
      const validation = validateEmployeeTaxData(employeeData);
      if (!validation.isValid) {
        toast({
          title: "Validation Error",
          description: validation.errors.join(", "),
          variant: "destructive",
        });
        return;
      }

      // Perform MTD/PCB calculation
      const result = calculateMTDPCB(employeeData, new Date().getMonth() + 1);
      setCalculationResult(result);
      
      toast({
        title: "Calculation Complete",
        description: `MTD/PCB calculated: ${formatCurrency(result.mtdCalculation.mtdAmount)}`,
      });
      
    } catch (error: any) {
      console.error("Tax calculation error:", error);
      toast({
        title: "Calculation Error",
        description: error.message || "Failed to calculate tax. Please check input data.",
        variant: "destructive",
      });
    } finally {
      setIsCalculating(false);
    }
  };

  const updateEmployeeData = (field: string, value: any) => {
    setEmployeeData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const updateAllowance = (type: string, value: number) => {
    setEmployeeData(prev => ({
      ...prev,
      allowances: {
        ...prev.allowances,
        [type]: value
      }
    }));
  };

  const updateRelief = (type: string, value: number) => {
    setEmployeeData(prev => ({
      ...prev,
      reliefs: {
        ...prev.reliefs,
        [type]: value
      }
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Malaysian Tax Calculator</h2>
          <p className="text-gray-600">LHDN 2025 compliant MTD/PCB calculation with Budget 2025 amendments</p>
        </div>
        <Badge variant="outline" className="flex items-center space-x-1">
          <Calculator className="w-4 h-4" />
          <span>LHDN 2025</span>
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="w-5 h-5" />
              <span>Employee Tax Data</span>
            </CardTitle>
            <CardDescription>Enter employee information for MTD/PCB calculation</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="allowances">Allowances</TabsTrigger>
                <TabsTrigger value="reliefs">Tax Reliefs</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="employeeId">Employee ID</Label>
                    <Input
                      id="employeeId"
                      value={employeeData.employeeId}
                      onChange={(e) => updateEmployeeData('employeeId', e.target.value)}
                      placeholder="EMP001"
                    />
                  </div>
                  <div>
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      value={employeeData.fullName}
                      onChange={(e) => updateEmployeeData('fullName', e.target.value)}
                      placeholder="Employee Name"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="residencyStatus">Residency Status</Label>
                    <Select value={employeeData.residencyStatus} onValueChange={(value) => updateEmployeeData('residencyStatus', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="resident">Resident</SelectItem>
                        <SelectItem value="non-resident">Non-Resident</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="basicSalary">Basic Salary (RM)</Label>
                    <Input
                      id="basicSalary"
                      type="number"
                      value={employeeData.basicSalary}
                      onChange={(e) => updateEmployeeData('basicSalary', parseFloat(e.target.value) || 0)}
                      placeholder="5000"
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="allowances" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="transport">Transport (RM)</Label>
                    <Input
                      id="transport"
                      type="number"
                      value={employeeData.allowances.transport || 0}
                      onChange={(e) => updateAllowance('transport', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="medical">Medical (RM)</Label>
                    <Input
                      id="medical"
                      type="number"
                      value={employeeData.allowances.medical || 0}
                      onChange={(e) => updateAllowance('medical', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="housing">Housing (RM)</Label>
                    <Input
                      id="housing"
                      type="number"
                      value={employeeData.allowances.housing || 0}
                      onChange={(e) => updateAllowance('housing', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="overtime">Overtime (RM)</Label>
                    <Input
                      id="overtime"
                      type="number"
                      value={employeeData.allowances.overtime || 0}
                      onChange={(e) => updateAllowance('overtime', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="reliefs" className="space-y-4">
                {employeeData.residencyStatus === 'resident' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="personal">Personal Relief (RM)</Label>
                      <Input
                        id="personal"
                        type="number"
                        value={employeeData.reliefs.personal || 12000}
                        onChange={(e) => updateRelief('personal', parseFloat(e.target.value) || 0)}
                        placeholder="12000"
                      />
                      <p className="text-xs text-gray-500 mt-1">Max: RM12,000</p>
                    </div>
                    <div>
                      <Label htmlFor="education">Education (RM)</Label>
                      <Input
                        id="education"
                        type="number"
                        value={employeeData.reliefs.education || 0}
                        onChange={(e) => updateRelief('education', parseFloat(e.target.value) || 0)}
                      />
                      <p className="text-xs text-gray-500 mt-1">Max: RM8,000 (Budget 2025)</p>
                    </div>
                    <div>
                      <Label htmlFor="medical">Medical Relief (RM)</Label>
                      <Input
                        id="medical"
                        type="number"
                        value={employeeData.reliefs.medical || 0}
                        onChange={(e) => updateRelief('medical', parseFloat(e.target.value) || 0)}
                      />
                      <p className="text-xs text-gray-500 mt-1">Max: RM10,000 (Budget 2025)</p>
                    </div>
                    <div>
                      <Label htmlFor="lifestyle">Lifestyle Relief (RM)</Label>
                      <Input
                        id="lifestyle"
                        type="number"
                        value={employeeData.reliefs.lifestyle || 0}
                        onChange={(e) => updateRelief('lifestyle', parseFloat(e.target.value) || 0)}
                      />
                      <p className="text-xs text-gray-500 mt-1">Max: RM3,000 (Budget 2025)</p>
                    </div>
                  </div>
                )}
                {employeeData.residencyStatus === 'non-resident' && (
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      Non-resident employees are not eligible for tax reliefs. 
                      Tax is calculated at a flat rate of 30% on taxable remuneration.
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>

            <div className="mt-6">
              <Button 
                onClick={handleCalculate} 
                className="w-full" 
                disabled={isCalculating}
              >
                <Calculator className="w-4 h-4 mr-2" />
                {isCalculating ? "Calculating..." : "Calculate MTD/PCB"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5" />
              <span>Calculation Results</span>
            </CardTitle>
            <CardDescription>MTD/PCB calculation breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {calculationResult ? (
              <div className="space-y-6">
                {/* Summary */}
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Monthly Tax Deduction (MTD/PCB)</span>
                    <span className="text-2xl font-bold text-green-600">
                      {formatCurrency(calculationResult.mtdCalculation.mtdAmount)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Method: {calculationResult.mtdCalculation.method} 
                    ({calculationResult.mtdCalculation.effectiveRate.toFixed(2)}% effective rate)
                  </p>
                </div>

                {/* Monthly Remuneration */}
                <div>
                  <h4 className="font-medium mb-2">Monthly Remuneration</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Basic Salary:</span>
                      <span>{formatCurrency(calculationResult.monthlyRemuneration.basicSalary)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Allowances:</span>
                      <span>{formatCurrency(calculationResult.monthlyRemuneration.totalAllowances)}</span>
                    </div>
                    <div className="flex justify-between font-medium border-t pt-2">
                      <span>Gross Remuneration:</span>
                      <span>{formatCurrency(calculationResult.monthlyRemuneration.grossRemuneration)}</span>
                    </div>
                  </div>
                </div>

                {/* Annual Calculation (Residents only) */}
                {calculationResult.annualCalculation && (
                  <div>
                    <h4 className="font-medium mb-2">Annual Projection</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Projected Annual Income:</span>
                        <span>{formatCurrency(calculationResult.annualCalculation.projectedAnnualIncome)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Tax Reliefs:</span>
                        <span>{formatCurrency(calculationResult.annualCalculation.totalReliefs)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Chargeable Income:</span>
                        <span>{formatCurrency(calculationResult.annualCalculation.chargeableIncome)}</span>
                      </div>
                      <div className="flex justify-between font-medium border-t pt-2">
                        <span>Annual Tax:</span>
                        <span>{formatCurrency(calculationResult.annualCalculation.annualTax)}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Compliance Notes */}
                <div>
                  <h4 className="font-medium mb-2 flex items-center">
                    <AlertTriangle className="w-4 h-4 mr-1" />
                    Compliance Notes
                  </h4>
                  <div className="space-y-1">
                    {calculationResult.complianceNotes.map((note, index) => (
                      <p key={index} className="text-xs text-gray-600 flex items-start">
                        <span className="w-2 h-2 bg-blue-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                        {note}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <Calculator className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Enter employee data and click "Calculate MTD/PCB" to see results</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
