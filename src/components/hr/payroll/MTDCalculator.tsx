import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calculator, TrendingUp, DollarSign, Receipt } from 'lucide-react';
import { EnhancedMTDService, type EmployeeForMTD, type ComprehensiveMTDResult } from '@/services/payroll/enhanced-mtd-service';
import { useToast } from '@/hooks/use-toast';

interface MTDCalculatorProps {
  employee: EmployeeForMTD;
  onCalculationComplete?: (result: ComprehensiveMTDResult) => void;
}

export const MTDCalculator: React.FC<MTDCalculatorProps> = ({ employee, onCalculationComplete }) => {
  const [month, setMonth] = useState<number>(new Date().getMonth() + 1);
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [additionalRemuneration, setAdditionalRemuneration] = useState<number>(0);
  const [allowableDeductions, setAllowableDeductions] = useState<number>(0);
  const [zakatAmount, setZakatAmount] = useState<number>(0);
  const [result, setResult] = useState<ComprehensiveMTDResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const { toast } = useToast();

  const handleCalculate = async () => {
    setIsCalculating(true);
    try {
      const calculationResult = await EnhancedMTDService.calculateComprehensiveMTD({
        employee,
        month,
        year,
        additional_remuneration: additionalRemuneration,
        allowable_deductions: allowableDeductions,
        zakat_amount: zakatAmount
      });

      setResult(calculationResult);
      onCalculationComplete?.(calculationResult);
      
      toast({
        title: "MTD Calculation Complete",
        description: `Total MTD: RM${calculationResult.total_mtd.toFixed(2)}`,
      });
    } catch (error) {
      console.error('MTD calculation error:', error);
      toast({
        title: "Calculation Error",
        description: "Failed to calculate MTD. Please check the inputs and try again.",
        variant: "destructive",
      });
    } finally {
      setIsCalculating(false);
    }
  };

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            MTD Calculator - LHDN 2025
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="year">Tax Year</Label>
              <Input
                id="year"
                type="number"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                min="2020"
                max="2030"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="month">Calculation Month</Label>
              <Select value={month.toString()} onValueChange={(value) => setMonth(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map(m => (
                    <SelectItem key={m.value} value={m.value.toString()}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="additional">Additional Remuneration</Label>
              <Input
                id="additional"
                type="number"
                value={additionalRemuneration}
                onChange={(e) => setAdditionalRemuneration(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                step="0.01"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="deductions">Allowable Deductions</Label>
              <Input
                id="deductions"
                type="number"
                value={allowableDeductions}
                onChange={(e) => setAllowableDeductions(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                step="0.01"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="zakat">Zakat Amount</Label>
              <Input
                id="zakat"
                type="number"
                value={zakatAmount}
                onChange={(e) => setZakatAmount(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                step="0.01"
              />
            </div>
          </div>

          <Button 
            onClick={handleCalculate} 
            disabled={isCalculating}
            className="w-full"
          >
            {isCalculating ? 'Calculating...' : 'Calculate MTD'}
          </Button>
        </CardContent>
      </Card>

      {/* Employee Info Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Employee Tax Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label className="text-sm text-muted-foreground">Tax Category</Label>
              <Badge variant="secondary">{employee.tax_category}</Badge>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Children</Label>
              <p className="font-medium">{employee.children_count}</p>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Basic Salary</Label>
              <p className="font-medium">RM{employee.basic_salary.toLocaleString()}</p>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Status</Label>
              <Badge variant={employee.resident_status === 'resident' ? 'default' : 'destructive'}>
                {employee.resident_status}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Section */}
      {result && (
        <div className="space-y-4">
          {/* Main Results */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5" />
                MTD Calculation Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-primary/5 rounded-lg">
                  <DollarSign className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <p className="text-sm text-muted-foreground">Normal MTD</p>
                  <p className="text-2xl font-bold">RM{result.normal_mtd.toFixed(2)}</p>
                </div>
                
                <div className="text-center p-4 bg-secondary/5 rounded-lg">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 text-secondary" />
                  <p className="text-sm text-muted-foreground">Additional MTD</p>
                  <p className="text-2xl font-bold">RM{result.additional_mtd.toFixed(2)}</p>
                </div>
                
                <div className="text-center p-4 bg-accent/5 rounded-lg">
                  <Calculator className="h-8 w-8 mx-auto mb-2 text-accent" />
                  <p className="text-sm text-muted-foreground">Total MTD</p>
                  <p className="text-3xl font-bold text-primary">RM{result.total_mtd.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Income & Tax Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Estimated Annual Income:</span>
                  <span className="font-medium">RM{result.estimated_annual_income.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Taxable Income:</span>
                  <span className="font-medium">RM{result.taxable_income.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax Bracket:</span>
                  <Badge variant="outline" className="text-xs">{result.tax_bracket_used}</Badge>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Annual Tax:</span>
                  <span className="font-medium">RM{result.breakdown.annual_tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Remaining Tax:</span>
                  <span className="font-medium">RM{result.breakdown.remaining_tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Months Remaining:</span>
                  <span className="font-medium">{result.breakdown.months_remaining}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>EPF & Reliefs</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">EPF Calculation</h4>
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Current EPF:</span>
                      <span>RM{result.epf_calculation.current_epf.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">YTD EPF:</span>
                      <span>RM{result.epf_calculation.ytd_epf.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Remaining Capacity:</span>
                      <span>RM{result.epf_calculation.remaining_epf_capacity.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Tax Reliefs Applied</h4>
                  <div className="text-sm space-y-1">
                    {Object.entries(result.breakdown.reliefs_applied).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-muted-foreground capitalize">{key.replace('_', ' ')}:</span>
                        <span>RM{value.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};