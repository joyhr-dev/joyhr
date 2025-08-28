import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calculator, Users, AlertCircle, CheckCircle, Server } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Employee } from '@/types/payroll';

interface PayrollMTDCalculatorProps {
  employees: Employee[];
  payrollEndDate?: string;
  onMTDCalculated?: (results: any[]) => void;
}

export const PayrollMTDCalculator: React.FC<PayrollMTDCalculatorProps> = ({
  employees,
  payrollEndDate,
  onMTDCalculated
}) => {
  const [isCalculating, setIsCalculating] = useState(false);
  const [mtdResults, setMtdResults] = useState<any[]>([]);
  const [pythonServerStatus, setPythonServerStatus] = useState<'unknown' | 'connected' | 'disconnected'>('unknown');
  const { toast } = useToast();

  // Calculate months remaining based on payroll end date
  const calculateMonthsRemaining = (): number => {
    if (!payrollEndDate) {
      // Fallback to current date if no payroll end date provided
      console.warn('⚠️ No payroll end date provided, using current date');
      return Math.max(0, 12 - (new Date().getMonth() + 1));
    }

    const end = new Date(payrollEndDate);
    const monthsRemaining = 12 - (end.getMonth() + 1);
    
    console.log(`📅 Payroll end date: ${payrollEndDate}`);
    console.log(`📅 End date month: ${end.getMonth() + 1}`);
    console.log(`📅 Calculated months remaining: ${monthsRemaining}`);
    
    return Math.max(0, monthsRemaining);
  };

  const checkPythonServer = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/health", {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      });
      
      if (response.ok) {
        setPythonServerStatus('connected');
        toast({
          title: "Python Server Connected",
          description: "Successfully connected to MTD calculation server.",
        });
      } else {
        setPythonServerStatus('disconnected');
      }
    } catch (error) {
      setPythonServerStatus('disconnected');
      toast({
        title: "Python Server Disconnected",
        description: "Cannot connect to Python MTD calculation server at 127.0.0.1:8000",
        variant: "destructive",
      });
    }
  };

  /**
   * Map frontend employee categories to Python-compatible categories
   */
  const mapEmployeeCategoryForPython = (category?: string): 'normal' | 'non_resident' | 'rep' | 'knowledge_worker' | 'c_suite' => {
    if (!category) return 'normal';
    
    const categoryLower = category.toLowerCase();
    
    // Handle legacy categories by mapping them to new Python categories
    if (categoryLower.includes('resident') && !categoryLower.includes('non')) {
      return 'normal'; // RESIDENT -> normal
    }
    if (categoryLower.includes('non_resident') || categoryLower.includes('non-resident')) {
      return 'non_resident'; // NON_RESIDENT -> non_resident
    }
    if (categoryLower.includes('rep')) {
      return 'rep'; // REP -> rep
    }
    if (categoryLower.includes('knowledge')) {
      return 'knowledge_worker'; // KNOWLEDGE_WORKER -> knowledge_worker
    }
    if (categoryLower.includes('c_suite') || categoryLower.includes('c-suite')) {
      return 'c_suite'; // C_SUITE -> c_suite
    }
    
    // If it's already in the new format, return as-is
    if (['normal', 'non_resident', 'rep', 'knowledge_worker', 'c_suite'].includes(categoryLower)) {
      return categoryLower as 'normal' | 'non_resident' | 'rep' | 'knowledge_worker' | 'c_suite';
    }
    
    // Default fallback
    return 'normal';
  };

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
      console.log('🔥 Starting Python API MTD calculation for', employees.length, 'employees');

      const results = [];
      const calculatedMonthsRemaining = calculateMonthsRemaining();

      for (const employee of employees) {
        const pythonCompatibleCategory = mapEmployeeCategoryForPython(employee.employee_category);
        
        console.log(`💰 Processing MTD for ${employee.full_name}`);
        console.log(`📅 Using months_remaining: ${calculatedMonthsRemaining} (from payroll end date: ${payrollEndDate})`);
        console.log(`🏷️ Employee category: ${employee.employee_category} -> ${pythonCompatibleCategory} (Python-compatible)`);

        // Prepare comprehensive data for Python server with Python-compatible employee_category
        const requestBody = {
          // Basic salary and allowances
          basic_salary: employee.basic_salary || 0,
          monthly_allowance: employee.monthly_allowance || 0,
          
          // IMPORTANT: Use Python-compatible employee_category
          employee_category: pythonCompatibleCategory,
          
          // Time-based calculations - USE CALCULATED VALUE FROM PAYROLL END DATE
          months_remaining: calculatedMonthsRemaining,
          
          // Year-to-date income tracking
          ytd_income: employee.ytd_salary || 0,
          
          // EPF contributions
          ytd_epf: employee.epf_accumulated_ytd || 0,
          epf_monthly: employee.epf_monthly_contribution || employee.epf_current_month || 0,
          voluntary_epf: employee.voluntary_epf || 0,
          
          // MTD tracking
          ytd_mtd: employee.ytd_mtd || employee.mtd_accumulated_ytd || 0,
          
          // Zakat tracking
          ytd_zakat: employee.zakat_accumulated_ytd || employee.zakat_accumulated || 0,
          current_month_zakat: employee.zakat_current_month || 0,
          
          // Levy tracking (HRDC and other levies)
          ytd_levy: employee.ytd_levy || 0,
          current_month_levy: employee.current_month_levy || 0,
          
          // Family status for tax reliefs
          is_married: employee.is_married || false,
          spouse_is_working: employee.spouse_is_working || false,
          
          // Children details for tax reliefs
          children_u18: employee.children_u18 || employee.number_of_children || employee.children_count || 0,
          children_studying_8k: employee.children_studying_8k || 0,
          disabled_children: employee.disabled_children || 0,
          disabled_children_studying: employee.disabled_children_studying || 0,
          
          // Additional reliefs
          ytd_additional_reliefs: employee.ytd_additional_reliefs || 0,
          current_additional_reliefs: employee.current_additional_reliefs || 0,
          
          // Additional income and benefits
          current_additional_income: employee.current_additional_income || 0,
          current_bik: employee.current_bik || 0,
          
          // SOCSO tracking
          ytd_socso: employee.ytd_socso || 0,
          current_month_socso: employee.current_month_socso || 0,
        };

        console.log(`📤 Sending Python-compatible data to Python server for ${employee.full_name}:`, {
          ...requestBody,
          employee_category: pythonCompatibleCategory
        });

        const response = await fetch("http://127.0.0.1:8000/calculate_mtd", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
          throw new Error(`Failed to calculate MTD for ${employee.full_name}: ${response.statusText}`);
        }

        const mtdResult = await response.json();
        console.log(`📥 Received MTD result from Python server:`, mtdResult);
        
        // Extract the actual result from the Python response
        // The Python server might wrap the result in a 'result' key
        const actualResult = mtdResult.result || mtdResult;
        console.log(`🔍 Actual result extracted:`, actualResult);
        console.log(`🔍 Actual result keys:`, Object.keys(actualResult));

        results.push({
          employee_id: employee.id,
          employee_name: employee.full_name,
          tax_category: employee.tax_category || 'KA1',
          employee_category: pythonCompatibleCategory, // Store the Python-compatible category
          original_category: employee.employee_category, // Store the original category for reference
          total_mtd: actualResult.mtd_final || actualResult.monthly_mtd || 0,
          normal_mtd: actualResult.mtd_current || actualResult.monthly_mtd || 0,
          additional_mtd: actualResult.pcb_C || 0,
          estimated_annual_income: actualResult.p_reg_annual || actualResult.estimated_annual_income || 0,
          annual_tax_liability: actualResult.pcb_B || actualResult.annual_tax_liability || 0,
          effective_tax_rate: actualResult.effective_tax_rate || 0,
          tax_bracket_used: actualResult.tax_bracket_used || 'Unknown',
          months_remaining_used: calculatedMonthsRemaining,
          payroll_end_date: payrollEndDate,
          // Store detailed Python calculation results
          python_calculation_details: {
            p_reg: actualResult.p_reg || 0,
            p_reg_annual: actualResult.p_reg_annual || 0,
            mtd_current: actualResult.mtd_current || 0,
            pcb_A: actualResult.pcb_A || 0,
            pcb_B: actualResult.pcb_B || 0,
            p_add: actualResult.p_add || 0,
            p_add_annual: actualResult.p_add_annual || 0,
            pcb_C: actualResult.pcb_C || 0,
            mtd_final: actualResult.mtd_final || 0,
            K: actualResult.K || 0,
            K1: actualResult.K1 || 0,
            K2: actualResult.K2 || 0,
            // Enhanced breakdown data
            individual_relief: actualResult.individual_relief || 0,
            spouse_relief: actualResult.spouse_relief || 0,
            children_relief: actualResult.children_relief || 0,
            additional_reliefs: actualResult.additional_reliefs || 0,
            socso_relief: actualResult.socso_relief || 0,
            total_reliefs: actualResult.total_reliefs || 0,
            Kt: actualResult.Kt || 0,
            months_remaining: calculatedMonthsRemaining, // Include in detailed results
          },
          python_response: {
            ...actualResult,
            // Enhanced breakdown structure
            breakdown: {
              individual_relief: actualResult.individual_relief || 0,
              spouse_relief: actualResult.spouse_relief || 0,
              children_relief: actualResult.children_relief || 0,
              additional_reliefs: actualResult.additional_reliefs || 0,
              socso_relief: actualResult.socso_relief || 0,
              total_reliefs: actualResult.total_reliefs || 0,
              p_reg: actualResult.p_reg || 0,
              p_reg_annual: actualResult.p_reg_annual || 0,
              pcb_A: actualResult.pcb_A || 0,
              pcb_B: actualResult.pcb_B || 0,
              pcb_C: actualResult.pcb_C || 0,
              K: actualResult.K || 0,
              K1: actualResult.K1 || 0,
              K2: actualResult.K2 || 0,
              Kt: actualResult.Kt || 0,
              months_remaining: calculatedMonthsRemaining, // Include in breakdown
            }
          }
        });

        console.log(`✅ Done: ${employee.full_name} → RM ${(actualResult.mtd_final || actualResult.monthly_mtd || 0).toFixed(2)} (category: ${pythonCompatibleCategory}, months_remaining: ${calculatedMonthsRemaining})`);
      }

      setMtdResults(results);
      onMTDCalculated?.(results);

      toast({
        title: "MTD Calculation Complete",
        description: `Calculated MTD for ${employees.length} employees using Python-compatible categories and ${calculatedMonthsRemaining} months remaining.`,
      });

    } catch (error) {
      console.error('❌ Error calculating MTD with Python server:', error);
      toast({
        title: "MTD Calculation Error",
        description: "Failed to calculate MTD. Please check your Python server connection and try again.",
        variant: "destructive",
      });
    } finally {
      setIsCalculating(false);
    }
  };

  const calculatedMonthsRemaining = calculateMonthsRemaining();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            Python MTD Calculator Connection
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Connect to Python server for MTD calculations using payroll period-based months remaining calculation.
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Badge 
                variant={pythonServerStatus === 'connected' ? 'default' : 'destructive'}
                className="flex items-center gap-1"
              >
                {pythonServerStatus === 'connected' ? (
                  <CheckCircle className="h-3 w-3" />
                ) : (
                  <AlertCircle className="h-3 w-3" />
                )}
                Python Server: {pythonServerStatus === 'connected' ? 'Connected' : 'Disconnected'}
              </Badge>
              <span className="text-sm text-muted-foreground">
                127.0.0.1:8000
              </span>
            </div>
            <Button variant="outline" onClick={checkPythonServer}>
              Test Connection
            </Button>
          </div>

          {pythonServerStatus === 'connected' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2 text-green-800 mb-2">
                <CheckCircle className="h-4 w-4" />
                <span className="font-medium">Enhanced Data Mapping Active</span>
              </div>
              <p className="text-sm text-green-700">
                All employee fields including payroll period-based months remaining calculation are now mapped to Python calculator payload.
              </p>
              {payrollEndDate && (
                <div className="mt-2 text-sm text-green-700">
                  <strong>Payroll End Date:</strong> {payrollEndDate} → <strong>Months Remaining:</strong> {calculatedMonthsRemaining}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Enhanced MTD Calculation
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Calculate MTD using payroll period-based months remaining and comprehensive employee data.
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {employees.length} employees ready
                </span>
              </div>
              <Badge variant="outline" className="text-xs">
                Months Remaining: {calculatedMonthsRemaining}
              </Badge>
              <Badge variant="outline" className="text-xs">
                Full Field Mapping
              </Badge>
            </div>
            <Button 
              onClick={handleCalculateAllMTD}
              disabled={isCalculating || pythonServerStatus !== 'connected'}
              className="flex items-center gap-2"
            >
              {isCalculating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Calculating...
                </>
              ) : (
                <>
                  <Calculator className="h-4 w-4" />
                  Calculate Enhanced MTD
                </>
              )}
            </Button>
          </div>

          {pythonServerStatus === 'disconnected' && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
              <div className="flex items-center gap-2 text-destructive mb-2">
                <AlertCircle className="h-4 w-4" />
                <span className="font-medium">Python Server Required</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Please ensure your Python MTD calculation server is running on 127.0.0.1:8000 before proceeding.
              </p>
            </div>
          )}

          {mtdResults.length > 0 && (
            <div className="mt-6">
              <h4 className="font-medium mb-4">Enhanced MTD Calculation Results</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {mtdResults.map((result, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">{result.employee_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {result.employee_category} | {result.tax_category} | {result.months_remaining_used} months remaining
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">RM {result.total_mtd.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">
                        {result.effective_tax_rate.toFixed(2)}% rate
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
