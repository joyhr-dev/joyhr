
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calculator, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { EnhancedMTDService, type EmployeeForMTD, type ComprehensiveMTDResult } from '@/services/payroll/enhanced-mtd-service';
import { EmployeeCategorySelector } from './EmployeeCategorySelector';

interface MTDCalculatorProps {
  employee: EmployeeForMTD;
  onCalculationComplete?: (result: ComprehensiveMTDResult) => void;
}

export const MTDCalculator: React.FC<MTDCalculatorProps> = ({ employee, onCalculationComplete }) => {
  const [isCalculating, setIsCalculating] = useState(false);
  const [mtdResult, setMtdResult] = useState<ComprehensiveMTDResult | null>(null);
  const [currentEmployee, setCurrentEmployee] = useState<EmployeeForMTD>(employee);
  const [calculationInputs, setCalculationInputs] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    currentGrossSalary: employee.basic_salary || 0,
    bonusThisMonth: 0,
    allowancesThisMonth: 0,
    otherBenefits: 0
  });
  const { toast } = useToast();

  const handleCalculateMTD = async () => {
    setIsCalculating(true);
    try {
      console.log('🚀 Starting Enhanced MTD calculation for employee:', currentEmployee.id);
      
      const result = await EnhancedMTDService.calculateComprehensiveMTD({
        employee: currentEmployee,
        month: calculationInputs.month,
        year: calculationInputs.year,
        current_gross_salary: calculationInputs.currentGrossSalary,
        bonus_this_month: calculationInputs.bonusThisMonth,
        allowances_this_month: calculationInputs.allowancesThisMonth,
        other_benefits: calculationInputs.otherBenefits
      });

      setMtdResult(result);
      onCalculationComplete?.(result);

      toast({
        title: "MTD Calculation Complete",
        description: `Enhanced MTD calculation completed using LHDN 2025 progressive tax structure for ${result.employee_category_used} category.`,
      });

    } catch (error) {
      console.error('Error calculating MTD:', error);
      toast({
        title: "Calculation Error",
        description: "Failed to calculate MTD. Please check employee data and try again.",
        variant: "destructive",
      });
    } finally {
      setIsCalculating(false);
    }
  };

  const handleEmployeeCategoryChange = (category: string) => {
    setCurrentEmployee(prev => ({
      ...prev,
      employee_category: category as 'RESIDENT' | 'NON_RESIDENT' | 'REP' | 'KNOWLEDGE_WORKER' | 'C_SUITE'
    }));
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'RESIDENT': return 'bg-blue-100 text-blue-800';
      case 'NON_RESIDENT': return 'bg-red-100 text-red-800';
      case 'REP': return 'bg-green-100 text-green-800';
      case 'KNOWLEDGE_WORKER': return 'bg-purple-100 text-purple-800';
      case 'C_SUITE': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number) => `RM${amount.toFixed(2)}`;

  return (
    <div className="space-y-6">
      {/* Employee Tax Profile Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Enhanced MTD Calculator - LHDN 2025 with Employee Categories
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <EmployeeCategorySelector
                value={currentEmployee.employee_category || 'RESIDENT'}
                onValueChange={handleEmployeeCategoryChange}
              />
            </div>
            <div className="space-y-3">
              <div className="flex flex-col space-y-1">
                <span className="text-sm text-muted-foreground">Tax Category</span>
                <Badge variant="secondary">{currentEmployee.tax_category}</Badge>
              </div>
              <div className="flex flex-col space-y-1">
                <span className="text-sm text-muted-foreground">Children Count</span>
                <span className="font-medium">{currentEmployee.children_count}</span>
              </div>
              <div className="flex flex-col space-y-1">
                <span className="text-sm text-muted-foreground">Resident Status</span>
                <Badge variant={currentEmployee.resident_status === 'resident' ? 'default' : 'destructive'}>
                  {currentEmployee.resident_status}
                </Badge>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              {currentEmployee.is_disabled ? <CheckCircle className="h-4 w-4 text-green-600" /> : <AlertCircle className="h-4 w-4 text-muted-foreground" />}
              <span className="text-sm">Disabled Status</span>
            </div>
            <div className="flex items-center space-x-2">
              {currentEmployee.spouse_is_disabled ? <CheckCircle className="h-4 w-4 text-green-600" /> : <AlertCircle className="h-4 w-4 text-muted-foreground" />}
              <span className="text-sm">Spouse Disabled</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calculation Inputs */}
      <Card>
        <CardHeader>
          <CardTitle>Calculation Parameters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Month</Label>
              <Input
                type="number"
                min="1"
                max="12"
                value={calculationInputs.month}
                onChange={(e) => setCalculationInputs(prev => ({ ...prev, month: parseInt(e.target.value) || 1 }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Year</Label>
              <Input
                type="number"
                min="2025"
                value={calculationInputs.year}
                onChange={(e) => setCalculationInputs(prev => ({ ...prev, year: parseInt(e.target.value) || 2025 }))}
              />
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Current Gross Salary</Label>
              <Input
                type="number"
                step="0.01"
                value={calculationInputs.currentGrossSalary}
                onChange={(e) => setCalculationInputs(prev => ({ ...prev, currentGrossSalary: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Bonus This Month</Label>
              <Input
                type="number"
                step="0.01"
                value={calculationInputs.bonusThisMonth}
                onChange={(e) => setCalculationInputs(prev => ({ ...prev, bonusThisMonth: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Allowances This Month</Label>
              <Input
                type="number"
                step="0.01"
                value={calculationInputs.allowancesThisMonth}
                onChange={(e) => setCalculationInputs(prev => ({ ...prev, allowancesThisMonth: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Other Benefits</Label>
              <Input
                type="number"
                step="0.01"
                value={calculationInputs.otherBenefits}
                onChange={(e) => setCalculationInputs(prev => ({ ...prev, otherBenefits: parseFloat(e.target.value) || 0 }))}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button 
              onClick={handleCalculateMTD}
              disabled={isCalculating}
              className="flex items-center gap-2"
            >
              <Calculator className="h-4 w-4" />
              {isCalculating ? 'Calculating...' : 'Calculate Enhanced MTD'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* MTD Results */}
      {mtdResult && (
        <div className="space-y-4">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Card className="bg-blue-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-blue-600">Total MTD</span>
                </div>
                <p className="text-2xl font-bold text-blue-900">{formatCurrency(mtdResult.total_mtd)}</p>
              </CardContent>
            </Card>

            <Card className="bg-green-50">
              <CardContent className="p-4">
                <div className="text-sm text-green-600">Annual Tax</div>
                <p className="text-xl font-bold text-green-900">{formatCurrency(mtdResult.annual_tax_liability)}</p>
              </CardContent>
            </Card>

            <Card className="bg-purple-50">
              <CardContent className="p-4">
                <div className="text-sm text-purple-600">Effective Rate</div>
                <p className="text-xl font-bold text-purple-900">{mtdResult.effective_tax_rate.toFixed(2)}%</p>
              </CardContent>
            </Card>

            <Card className="bg-orange-50">
              <CardContent className="p-4">
                <div className="text-sm text-orange-600">Tax Bracket</div>
                <p className="text-sm font-bold text-orange-900">{mtdResult.tax_bracket_used}</p>
              </CardContent>
            </Card>

            <Card className="bg-teal-50">
              <CardContent className="p-4">
                <div className="text-sm text-teal-600">Employee Category</div>
                <Badge className={`text-xs ${getCategoryColor(mtdResult.employee_category_used)}`}>
                  {mtdResult.employee_category_used}
                </Badge>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed MTD Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Income Calculation */}
              <div>
                <h4 className="font-medium mb-2">Income Calculation</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span>Gross Monthly Income:</span>
                    <span className="font-medium">{formatCurrency(mtdResult.gross_monthly_income)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated Annual Income:</span>
                    <span className="font-medium">{formatCurrency(mtdResult.estimated_annual_income)}</span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Tax Reliefs */}
              <div>
                <h4 className="font-medium mb-2">Tax Reliefs Applied</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span>Individual Relief:</span>
                    <span className="font-medium">{formatCurrency(mtdResult.relief_breakdown.individual_relief)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Spouse Relief:</span>
                    <span className="font-medium">{formatCurrency(mtdResult.relief_breakdown.spouse_relief)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Child Relief:</span>
                    <span className="font-medium">{formatCurrency(mtdResult.relief_breakdown.child_relief)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>EPF Relief:</span>
                    <span className="font-medium">{formatCurrency(mtdResult.relief_breakdown.epf_relief)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Disabled Self Relief:</span>
                    <span className="font-medium">{formatCurrency(mtdResult.relief_breakdown.disabled_self_relief)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Disabled Spouse Relief:</span>
                    <span className="font-medium">{formatCurrency(mtdResult.relief_breakdown.disabled_spouse_relief)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 font-medium">
                    <span>Total Reliefs:</span>
                    <span>{formatCurrency(mtdResult.total_reliefs)}</span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* MTD Calculation */}
              <div>
                <h4 className="font-medium mb-2">MTD Calculation</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span>Chargeable Income:</span>
                    <span className="font-medium">{formatCurrency(mtdResult.chargeable_income)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Monthly MTD Required:</span>
                    <span className="font-medium">{formatCurrency(mtdResult.monthly_mtd_required)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>YTD MTD Should Be:</span>
                    <span className="font-medium">{formatCurrency(mtdResult.ytd_mtd_should_be)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>MTD Adjustment:</span>
                    <span className="font-medium">{formatCurrency(mtdResult.mtd_adjustment)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Normal MTD:</span>
                    <span className="font-medium">{formatCurrency(mtdResult.normal_mtd)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Additional MTD:</span>
                    <span className="font-medium">{formatCurrency(mtdResult.additional_mtd)}</span>
                  </div>
                </div>
              </div>

              {/* Zakat Information */}
              {mtdResult.zakat_monthly > 0 && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-medium mb-2">Zakat Calculation</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex justify-between">
                        <span>Monthly Zakat:</span>
                        <span className="font-medium">{formatCurrency(mtdResult.zakat_monthly)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>YTD Zakat:</span>
                        <span className="font-medium">{formatCurrency(mtdResult.zakat_ytd)}</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Calculation Notes */}
              {mtdResult.calculation_notes.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-medium mb-2">Calculation Notes</h4>
                    <ul className="text-sm space-y-1">
                      {mtdResult.calculation_notes.map((note, index) => (
                        <li key={index} className="text-muted-foreground">• {note}</li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
