
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calculator, TrendingUp, Users, AlertCircle, CheckCircle } from 'lucide-react';
import { EnhancedMTDService, type EmployeeForMTD } from '@/services/payroll/enhanced-mtd-service';
import { useToast } from '@/hooks/use-toast';
import { EMPLOYEE_CATEGORY_TAX_RATES } from '@/types/mtd';

interface Employee {
  id: string;
  full_name: string;
  basic_salary: number;
  ytd_salary: number;
  ytd_mtd: number;
  months_worked: number;
  tax_category?: 'KA1' | 'KA2' | 'KA3';
  children_count?: number;
  is_disabled?: boolean;
  spouse_is_disabled?: boolean;
  resident_status?: 'resident' | 'non_resident';
  special_category?: 'REP' | 'KNOWLEDGE_WORKER' | null;
  employee_category?: 'RESIDENT' | 'NON_RESIDENT' | 'REP' | 'KNOWLEDGE_WORKER' | 'C_SUITE';
  epf_rate?: number;
  is_married?: boolean;
  spouse_is_working?: boolean;
  remaining_months?: number;
  mtd_accumulated?: number;
  zakat_current_month?: number;
  zakat_accumulated_ytd?: number;
  epf_accumulated_ytd?: number;
  epf_monthly_contribution?: number;
  number_of_children?: number;
}

interface PayrollMTDCalculatorProps {
  employees: Employee[];
  onMTDCalculated?: (results: any[]) => void;
}

export const PayrollMTDCalculator: React.FC<PayrollMTDCalculatorProps> = ({
  employees,
  onMTDCalculated
}) => {
  const [isCalculating, setIsCalculating] = useState(false);
  const [mtdResults, setMtdResults] = useState<any[]>([]);
  const { toast } = useToast();

  const handleCalculateAllMTD = async () => {
    if (!employees || employees.length === 0) {
      toast({
        title: "No Employees",
        description: "No employees found to calculate MTD for.",
        variant: "destructive",
      });
      return;
    }

    setIsCalculating(true);
    try {
      console.log('🔥 Starting Enhanced MTD calculation for', employees.length, 'employees');
      
      const results = [];
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();

      for (const employee of employees) {
        console.log(`💰 Processing MTD for ${employee.full_name}:`, {
          employeeCategory: employee.employee_category,
          taxCategory: employee.tax_category,
          basicSalary: employee.basic_salary,
          residentStatus: employee.resident_status
        });

        // Convert employee to EmployeeForMTD format using permanent settings
        const employeeForMTD: EmployeeForMTD = {
          id: employee.id,
          basic_salary: employee.basic_salary || 0,
          tax_category: employee.tax_category || 'KA1',
          children_count: employee.number_of_children || employee.children_count || 0,
          is_disabled: employee.is_disabled || false,
          spouse_is_disabled: employee.spouse_is_disabled || false,
          resident_status: employee.resident_status || 'resident',
          special_category: employee.special_category || null,
          employee_category: employee.employee_category || 'RESIDENT',
          epf_rate: employee.epf_rate || 11,
          ytd_salary: employee.ytd_salary || 0,
          ytd_mtd: employee.ytd_mtd || 0,
          months_worked: employee.months_worked || currentMonth,
          is_married: employee.is_married || false,
          spouse_is_working: employee.spouse_is_working || false,
          number_of_children: employee.number_of_children || employee.children_count || 0,
          remaining_months: employee.remaining_months || Math.max(0, 12 - currentMonth),
          mtd_accumulated: employee.mtd_accumulated || 0,
          zakat_current_month: employee.zakat_current_month || 0,
          zakat_accumulated_ytd: employee.zakat_accumulated_ytd || 0,
          epf_accumulated_ytd: employee.epf_accumulated_ytd || 0,
          epf_monthly_contribution: employee.epf_monthly_contribution || 0
        };

        const mtdResult = await EnhancedMTDService.calculateComprehensiveMTD({
          employee: employeeForMTD,
          month: currentMonth,
          year: currentYear,
          current_gross_salary: employee.basic_salary || 0
        });
        
        results.push({
          employee_id: employee.id,
          employee_name: employee.full_name,
          tax_category: employee.tax_category || 'KA1',
          employee_category: employee.employee_category || 'RESIDENT',
          ...mtdResult
        });

        console.log(`✅ MTD calculated for ${employee.full_name}:`, {
          totalMTD: mtdResult.total_mtd,
          employeeCategory: mtdResult.employee_category_used,
          effectiveRate: mtdResult.effective_tax_rate
        });
      }

      setMtdResults(results);
      onMTDCalculated?.(results);

      toast({
        title: "Enhanced MTD Calculation Complete",
        description: `Successfully calculated comprehensive MTD for ${employees.length} employees using LHDN 2025 progressive tax structure.`,
      });

    } catch (error) {
      console.error('❌ Error calculating Enhanced MTD:', error);
      toast({
        title: "MTD Calculation Error",
        description: "Failed to calculate Enhanced MTD. Please check employee tax settings and try again.",
        variant: "destructive",
      });
    } finally {
      setIsCalculating(false);
    }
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

  const getCategoryDescription = (category: string) => {
    const categoryInfo = EMPLOYEE_CATEGORY_TAX_RATES[category as keyof typeof EMPLOYEE_CATEGORY_TAX_RATES];
    return categoryInfo ? categoryInfo.description : 'Progressive tax rates (0-30%)';
  };

  const getTotalMTD = () => {
    return mtdResults.reduce((total, result) => total + result.total_mtd, 0);
  };

  const getTotalAnnualTax = () => {
    return mtdResults.reduce((total, result) => total + result.annual_tax_liability, 0);
  };

  const getAverageEffectiveRate = () => {
    if (mtdResults.length === 0) return 0;
    const totalRate = mtdResults.reduce((sum, result) => sum + result.effective_tax_rate, 0);
    return totalRate / mtdResults.length;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Enhanced MTD Calculator - LHDN 2025 with Employee Categories
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Using permanent employee tax settings for accurate MTD calculations
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {employees?.length || 0} employees selected
                </span>
              </div>
              {mtdResults.length > 0 && (
                <div className="flex gap-2">
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    Total MTD: RM{getTotalMTD().toFixed(2)}
                  </Badge>
                  <Badge variant="outline">
                    Avg Rate: {getAverageEffectiveRate().toFixed(2)}%
                  </Badge>
                </div>
              )}
            </div>
            <Button 
              onClick={handleCalculateAllMTD}
              disabled={isCalculating || !employees?.length}
              className="flex items-center gap-2"
            >
              <Calculator className="h-4 w-4" />
              {isCalculating ? 'Calculating...' : 'Calculate Enhanced MTD'}
            </Button>
          </div>

          {mtdResults.length > 0 && (
            <>
              <div className="border rounded-lg p-4 bg-muted/50">
                <h4 className="font-medium mb-3">Enhanced MTD Results</h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {mtdResults.map((result) => (
                    <div key={result.employee_id} className="flex items-center justify-between p-3 bg-background rounded border">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{result.employee_name}</span>
                          <Badge variant="outline" className="text-xs">{result.tax_category}</Badge>
                          <Badge className={`text-xs ${getCategoryColor(result.employee_category)}`}>
                            {result.employee_category}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground grid grid-cols-2 gap-4 mt-1">
                          <span>Annual Income: RM{result.estimated_annual_income.toLocaleString()}</span>
                          <span>Tax Method: {getCategoryDescription(result.employee_category)}</span>
                          <span>Annual Tax: RM{result.annual_tax_liability.toFixed(2)}</span>
                          <span>Effective Rate: {result.effective_tax_rate.toFixed(2)}%</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium text-lg">RM{result.total_mtd.toFixed(2)}</div>
                        <div className="text-xs text-muted-foreground">
                          Normal: RM{result.normal_mtd.toFixed(2)} | 
                          Additional: RM{result.additional_mtd.toFixed(2)}
                        </div>
                        <Badge variant="secondary" className="text-xs mt-1">
                          {result.tax_bracket_used}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm text-blue-600">Total Employees</p>
                  <p className="text-lg font-semibold">{mtdResults.length}</p>
                </div>
                <div className="bg-green-50 p-3 rounded-lg">
                  <p className="text-sm text-green-600">Total Monthly MTD</p>
                  <p className="text-lg font-semibold">RM {getTotalMTD().toFixed(2)}</p>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg">
                  <p className="text-sm text-purple-600">Total Annual Tax</p>
                  <p className="text-lg font-semibold">RM {getTotalAnnualTax().toFixed(2)}</p>
                </div>
                <div className="bg-orange-50 p-3 rounded-lg">
                  <p className="text-sm text-orange-600">Average Effective Rate</p>
                  <p className="text-lg font-semibold">{getAverageEffectiveRate().toFixed(2)}%</p>
                </div>
              </div>
            </>
          )}

          {mtdResults.length === 0 && employees?.length > 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <AlertCircle className="h-8 w-8 mx-auto mb-2" />
              <p>Click "Calculate Enhanced MTD" to generate comprehensive tax calculations</p>
              <p className="text-sm">Using permanent employee tax settings and LHDN 2025 progressive structure</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
