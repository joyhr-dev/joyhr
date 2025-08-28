import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Calculator, Save, DollarSign, TrendingUp } from 'lucide-react';
import { Employee } from '@/hooks/useEmployeeData';
import { MTDService, MTDCalculationResult } from '@/services/payroll/mtd-service';
import { AllowanceService } from '@/services/allowance-service';
import { AllowanceSummary } from '@/types/payroll';
import { useCompanyData } from '@/hooks/useCompanyData';
import { EmployeeAllowancesManager } from './EmployeeAllowancesManager';
import { toast } from 'sonner';

interface EmployeeSalaryTabProps {
  employee: Employee;
  onEmployeeUpdated: () => void;
}

export const EmployeeSalaryTab: React.FC<EmployeeSalaryTabProps> = ({
  employee,
  onEmployeeUpdated
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [mtdResult, setMtdResult] = useState<MTDCalculationResult | null>(null);
  const [allowanceSummary, setAllowanceSummary] = useState<AllowanceSummary | null>(null);
  
  const { currentCompany } = useCompanyData();
  
  // Salary data state
  const [salaryData, setSalaryData] = useState({
    basic_salary: employee.basic_salary || 0,
    ytd_salary: employee.ytd_salary || 0,
    ytd_mtd: employee.ytd_mtd || 0,
    months_worked: employee.months_worked || 0
  });

  // Load allowance summary on component mount
  useEffect(() => {
    if (employee.id && currentCompany?.id) {
      loadAllowanceSummary();
    }
  }, [employee.id, currentCompany?.id]);

  const loadAllowanceSummary = async () => {
    try {
      const summary = await AllowanceService.getAllowanceSummary(employee.id);
      setAllowanceSummary(summary);
    } catch (error) {
      console.error('Error loading allowance summary:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setSalaryData(prev => ({
      ...prev,
      [field]: parseFloat(value) || 0
    }));
  };

  const handleCalculateMTD = async () => {
    setIsCalculating(true);
    try {
      const totalAllowances = allowanceSummary?.total_amount || 0;
      const result = await MTDService.calculateMTD({
        current_month_salary: salaryData.basic_salary + totalAllowances,
        ytd_salary: salaryData.ytd_salary,
        ytd_mtd: salaryData.ytd_mtd,
        months_worked: salaryData.months_worked,
        total_months_in_year: 12
      });
      
      setMtdResult(result);
      toast.success('MTD calculation completed successfully');
    } catch (error) {
      console.error('Error calculating MTD:', error);
      toast.error('Failed to calculate MTD');
    } finally {
      setIsCalculating(false);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      
      const { error } = await supabase
        .from('employees')
        .update({
          basic_salary: salaryData.basic_salary,
          ytd_salary: salaryData.ytd_salary,
          ytd_mtd: salaryData.ytd_mtd,
          months_worked: salaryData.months_worked,
          updated_at: new Date().toISOString()
        })
        .eq('id', employee.id);

      if (error) throw error;

      toast.success('Salary information saved successfully');
      onEmployeeUpdated();
    } catch (error) {
      console.error('Error saving salary data:', error);
      toast.error('Failed to save salary information');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAllowancesUpdated = () => {
    loadAllowanceSummary();
    onEmployeeUpdated();
  };

  const totalMonthlyGross = salaryData.basic_salary + (allowanceSummary?.total_amount || 0);

  return (
    <div className="space-y-6">
      {/* Current Salary Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Current Salary Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="basic_salary">Basic Salary (RM)</Label>
              <Input
                id="basic_salary"
                type="number"
                step="0.01"
                min="0"
                value={salaryData.basic_salary}
                onChange={(e) => handleInputChange('basic_salary', e.target.value)}
                placeholder="Enter basic salary"
              />
            </div>
            <div>
              <Label htmlFor="total_allowances">Total Monthly Allowances (RM)</Label>
              <Input
                id="total_allowances"
                type="number"
                step="0.01"
                min="0"
                value={allowanceSummary?.total_amount || 0}
                disabled
                className="bg-muted"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Calculated from individual allowance entries below
              </p>
            </div>
          </div>
          
          <div className="p-4 bg-muted rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Total Monthly Gross Salary:</span>
              <span className="text-lg font-bold">
                RM {totalMonthlyGross.toFixed(2)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Allowances Management */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-4">
        <p className="text-sm text-blue-800">
          <strong>Debug:</strong> currentCompany?.id = {currentCompany?.id ? currentCompany.id : 'undefined'}
        </p>
        <p className="text-sm text-blue-800">
          <strong>Employee ID:</strong> {employee.id}
        </p>
      </div>
      
      {currentCompany?.id ? (
        <EmployeeAllowancesManager
          employeeId={employee.id}
          companyId={currentCompany.id}
          onAllowancesUpdated={handleAllowancesUpdated}
        />
      ) : (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-800">
            <strong>Error:</strong> currentCompany is not available. Cannot render EmployeeAllowancesManager.
          </p>
        </div>
      )}

      {/* Year-to-Date Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Year-to-Date Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="ytd_salary">YTD Salary (RM)</Label>
              <Input
                id="ytd_salary"
                type="number"
                step="0.01"
                min="0"
                value={salaryData.ytd_salary}
                onChange={(e) => handleInputChange('ytd_salary', e.target.value)}
                placeholder="Previous months total salary"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Total salary paid in previous months this year
              </p>
            </div>
            <div>
              <Label htmlFor="ytd_mtd">YTD MTD (RM)</Label>
              <Input
                id="ytd_mtd"
                type="number"
                step="0.01"
                min="0"
                value={salaryData.ytd_mtd}
                onChange={(e) => handleInputChange('ytd_mtd', e.target.value)}
                placeholder="Previous MTD deductions"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Total MTD deducted in previous months
              </p>
            </div>
            <div>
              <Label htmlFor="months_worked">Months Worked</Label>
              <Input
                id="months_worked"
                type="number"
                min="0"
                max="12"
                value={salaryData.months_worked}
                onChange={(e) => handleInputChange('months_worked', e.target.value)}
                placeholder="Number of months worked"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Number of months worked this year
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* MTD Calculation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            MTD Calculation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={handleCalculateMTD}
            disabled={isCalculating}
            className="w-full"
          >
            {isCalculating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Calculating MTD...
              </>
            ) : (
              <>
                <Calculator className="h-4 w-4 mr-2" />
                Calculate Current Month MTD
              </>
            )}
          </Button>

          {mtdResult && (
            <div className="space-y-4">
              <Separator />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Estimated Annual Salary:</span>
                    <span className="font-medium">RM {mtdResult.estimated_annual_salary.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Annual Tax:</span>
                    <span className="font-medium">RM {mtdResult.annual_tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Remaining Tax:</span>
                    <span className="font-medium">RM {mtdResult.remaining_tax.toFixed(2)}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Months Remaining:</span>
                    <span className="font-medium">{mtdResult.months_remaining}</span>
                  </div>
                  {mtdResult.bracket_used && (
                    <div className="flex justify-between">
                      <span className="text-sm">Tax Bracket:</span>
                      <span className="font-medium">{mtdResult.bracket_used.tax_rate}% (RM{mtdResult.bracket_used.chargeable_income_min}+)</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="p-4 bg-primary/10 rounded-lg border-2 border-primary/20">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Current Month MTD:</span>
                  <span className="text-xl font-bold text-primary">
                    RM {mtdResult.monthly_mtd.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleSave}
          disabled={isLoading}
          className="min-w-32"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </div>
  );
};