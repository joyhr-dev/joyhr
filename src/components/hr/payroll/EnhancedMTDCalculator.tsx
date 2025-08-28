import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calculator, Settings, Eye, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { MTDCalculationInputForm } from './MTDCalculationInputForm';
import { MTDCalculationExplanation } from './MTDCalculationExplanation';
import { EnhancedMTDService, type EmployeeForMTD } from '@/services/payroll/enhanced-mtd-service';

interface EnhancedMTDCalculatorProps {
  employee: EmployeeForMTD;
  onCalculationComplete?: (result: any) => void;
}

export const EnhancedMTDCalculator: React.FC<EnhancedMTDCalculatorProps> = ({
  employee,
  onCalculationComplete
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationResult, setCalculationResult] = useState<any>(null);
  const [showResults, setShowResults] = useState(false);
  const { toast } = useToast();

  const handleCalculate = async (inputData: any) => {
    setIsCalculating(true);
    try {
      console.log('🚀 Starting enhanced MTD calculation with custom input data');
      
      // Create a temporary employee object with the input data
      const enhancedEmployee: EmployeeForMTD = {
        ...employee,
        basic_salary: inputData.basic_salary,
        monthly_allowance: inputData.monthly_allowance,
        ytd_income: inputData.ytd_income,
        ytd_epf_employee: inputData.ytd_epf,
        epf_monthly_contribution: inputData.epf_monthly,
        voluntary_epf: inputData.voluntary_epf,
        ytd_mtd: inputData.ytd_mtd,
        ytd_zakat: inputData.ytd_zakat,
        zakat_current_month: inputData.current_month_zakat,
        ytd_levy: inputData.ytd_levy,
        current_month_levy: inputData.current_month_levy,
        is_married: inputData.is_married,
        spouse_is_working: inputData.spouse_is_working,
        children_u18: inputData.children_u18,
        children_studying_8k: inputData.children_studying_8k,
        disabled_children: inputData.disabled_children,
        disabled_children_studying: inputData.disabled_children_studying,
        ytd_additional_reliefs: inputData.ytd_additional_reliefs,
        current_additional_reliefs: inputData.current_additional_reliefs,
        current_additional_income: inputData.current_additional_income,
        current_bik: inputData.current_bik,
        ytd_socso: inputData.ytd_socso,
        current_month_socso: inputData.current_month_socso,
        remaining_months: inputData.months_remaining,
      };

      // Calculate MTD using the enhanced service
      const result = await EnhancedMTDService.calculateComprehensiveMTD(
        enhancedEmployee,
        new Date().getMonth() + 1
      );

      // Create a payroll entry format for the explanation component
      const payrollEntry = {
        employee_id: employee.id,
        employee_name: employee.full_name,
        employee_category: inputData.employee_category,
        tax_category: employee.tax_category || 'KA1',
        gross_pay: inputData.basic_salary + inputData.monthly_allowance,
        statutory_deductions: {
          mtd: result.total_mtd,
          epf: 0, // Will be calculated separately
          socso: 0, // Will be calculated separately
          eis: 0, // Will be calculated separately
          hrdc: 0, // Will be calculated separately
        },
        python_response: {
          mtd_final: result.total_mtd,
          breakdown: {
            individual_relief: result.relief_breakdown.individual_relief,
            spouse_relief: result.relief_breakdown.spouse_relief,
            children_relief: result.relief_breakdown.child_relief,
            additional_reliefs: 0,
            socso_relief: 0,
            total_reliefs: result.total_reliefs,
            p_reg: result.estimated_annual_income,
            p_reg_annual: result.estimated_annual_income,
            pcb_A: result.normal_mtd,
            pcb_B: result.annual_tax_liability,
            pcb_C: result.additional_mtd,
            K: result.relief_breakdown.individual_relief,
            K1: result.relief_breakdown.spouse_relief,
            K2: result.relief_breakdown.child_relief,
            Kt: 0,
            months_remaining: inputData.months_remaining,
          }
        },
        python_calculation_details: {
          p_reg: result.estimated_annual_income,
          p_reg_annual: result.estimated_annual_income,
          mtd_current: result.normal_mtd,
          pcb_A: result.normal_mtd,
          pcb_B: result.annual_tax_liability,
          p_add: 0,
          p_add_annual: 0,
          pcb_C: result.additional_mtd,
          mtd_final: result.total_mtd,
          K: result.relief_breakdown.individual_relief,
          K1: result.relief_breakdown.spouse_relief,
          K2: result.relief_breakdown.child_relief,
        }
      };

      setCalculationResult(payrollEntry);
      setShowResults(true);
      onCalculationComplete?.(result);

      toast({
        title: "MTD Calculation Complete",
        description: `Calculated MTD: RM ${result.total_mtd.toFixed(2)} for ${employee.full_name}`,
      });

    } catch (error) {
      console.error('Error calculating MTD:', error);
      toast({
        title: "Calculation Error",
        description: "Failed to calculate MTD. Please check your input data and try again.",
        variant: "destructive",
      });
    } finally {
      setIsCalculating(false);
    }
  };

  const handleReset = () => {
    setCalculationResult(null);
    setShowResults(false);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Enhanced MTD Calculator
            </div>
            <Badge variant="outline" className="flex items-center gap-1">
              <Settings className="h-3 w-3" />
              Custom Input
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{employee.full_name}</p>
              <p className="text-sm text-muted-foreground">
                {employee.employee_category || 'RESIDENT'} • {employee.tax_category || 'KA1'}
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              {calculationResult && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowResults(!showResults)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  {showResults ? 'Hide' : 'Show'} Results
                </Button>
              )}
              
              <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Calculator className="h-4 w-4 mr-2" />
                    Calculate MTD
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>MTD Calculation Input</DialogTitle>
                  </DialogHeader>
                  
                  <MTDCalculationInputForm
                    employeeId={employee.id}
                    employeeName={employee.full_name}
                    onCalculate={handleCalculate}
                    onCancel={() => setIsOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {calculationResult && showResults && (
            <>
              <Separator />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">Calculation Results</h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleReset}
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    New Calculation
                  </Button>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">Total MTD</p>
                    <p className="text-lg font-bold text-red-600">
                      RM {calculationResult.statutory_deductions.mtd.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Normal MTD</p>
                    <p className="text-lg font-medium">
                      RM {calculationResult.python_calculation_details.pcb_A.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Additional MTD</p>
                    <p className="text-lg font-medium">
                      RM {calculationResult.python_calculation_details.pcb_C.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Annual Tax</p>
                    <p className="text-lg font-medium">
                      RM {calculationResult.python_calculation_details.pcb_B.toFixed(2)}
                    </p>
                  </div>
                </div>

                <MTDCalculationExplanation
                  entry={calculationResult}
                  employeeData={{
                    id: employee.id,
                    nationality: employee.nationality,
                    date_of_birth: employee.date_of_birth,
                  }}
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}; 