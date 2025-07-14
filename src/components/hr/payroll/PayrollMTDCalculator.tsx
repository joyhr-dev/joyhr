import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calculator, TrendingUp, Users, AlertCircle } from 'lucide-react';
import { MTDService } from '@/services/payroll/mtd-service';
import { useToast } from '@/hooks/use-toast';

interface Employee {
  id: string;
  full_name: string;
  basic_salary: number;
  ytd_salary: number;
  ytd_mtd: number;
  months_worked: number;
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
      const results = [];

      for (const employee of employees) {
        const mtdInput = {
          current_month_salary: employee.basic_salary || 0,
          ytd_salary: employee.ytd_salary || 0,
          ytd_mtd: employee.ytd_mtd || 0,
          months_worked: employee.months_worked || 1,
        };

        const mtdResult = await MTDService.calculateMTD(mtdInput);
        
        results.push({
          employee_id: employee.id,
          employee_name: employee.full_name,
          ...mtdResult
        });
      }

      setMtdResults(results);
      onMTDCalculated?.(results);

      toast({
        title: "MTD Calculation Complete",
        description: `Successfully calculated MTD for ${employees.length} employees using LHDN 2025 tax brackets.`,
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

  const getTotalMTD = () => {
    return mtdResults.reduce((total, result) => total + result.monthly_mtd, 0);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            MTD Calculator - LHDN 2025
          </CardTitle>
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
                <Badge variant="secondary" className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  Total MTD: RM{getTotalMTD().toFixed(2)}
                </Badge>
              )}
            </div>
            <Button 
              onClick={handleCalculateAllMTD}
              disabled={isCalculating || !employees?.length}
              className="flex items-center gap-2"
            >
              <Calculator className="h-4 w-4" />
              {isCalculating ? 'Calculating...' : 'Calculate MTD'}
            </Button>
          </div>

          {mtdResults.length > 0 && (
            <div className="border rounded-lg p-4 bg-muted/50">
              <h4 className="font-medium mb-3">MTD Calculation Results</h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {mtdResults.map((result) => (
                  <div key={result.employee_id} className="flex items-center justify-between p-2 bg-background rounded border">
                    <div>
                      <span className="font-medium">{result.employee_name}</span>
                      <div className="text-xs text-muted-foreground">
                        Annual Est: RM{result.estimated_annual_salary.toLocaleString()} | 
                        Annual Tax: RM{result.annual_tax.toFixed(2)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">RM{result.monthly_mtd.toFixed(2)}</div>
                      <div className="text-xs text-muted-foreground">monthly</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mtdResults.length === 0 && employees?.length > 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <AlertCircle className="h-8 w-8 mx-auto mb-2" />
              <p>Click "Calculate MTD" to generate tax deductions using LHDN 2025 brackets</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};