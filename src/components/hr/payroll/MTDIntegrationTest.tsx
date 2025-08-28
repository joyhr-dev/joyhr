import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calculator, TestTube, CheckCircle, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { EnhancedMTDService, type EmployeeForMTD } from '@/services/payroll/enhanced-mtd-service';
import { calculateStatutoryDeductions } from '@/utils/payroll/statutory-deductions';

interface MTDIntegrationTestProps {
  employee: EmployeeForMTD;
}

export const MTDIntegrationTest: React.FC<MTDIntegrationTestProps> = ({ employee }) => {
  const [testResults, setTestResults] = useState<any>(null);
  const [isTesting, setIsTesting] = useState(false);
  const { toast } = useToast();

  const runMTDTest = async () => {
    setTestResults(null);
    setIsTesting(true);
    
    try {
      console.log('🧪 Starting MTD integration test...');
      
      // Test 1: Direct Python calculation
      console.log('📊 Test 1: Direct Python calculation');
      const directCalculationData = {
        basic_salary: employee.basic_salary || 0,
        monthly_allowance: 0,
        months_remaining: employee.remaining_months || 11,
        ytd_income: employee.ytd_income || 0,
        ytd_epf: employee.ytd_epf_employee || 0,
        epf_monthly: employee.epf_monthly_contribution || 0,
        voluntary_epf: 0,
        ytd_mtd: employee.ytd_mtd || 0,
        ytd_zakat: employee.ytd_zakat || 0,
        current_month_zakat: employee.zakat_current_month || 0,
        ytd_levy: 0,
        current_month_levy: 0,
        is_married: employee.is_married || false,
        spouse_is_working: employee.spouse_is_working || false,
        children_u18: employee.children_u18 || 0,
        children_studying_8k: 0,
        disabled_children: 0,
        disabled_children_studying: 0,
        ytd_additional_reliefs: 0,
        current_additional_reliefs: 0,
        current_additional_income: 0,
        current_bik: 0,
        ytd_socso: 0,
        current_month_socso: 0,
        employee_category: employee.employee_category === 'RESIDENT' ? 'normal' : 
                          employee.employee_category === 'NON_RESIDENT' ? 'non_resident' :
                          employee.employee_category === 'REP' ? 'rep' :
                          employee.employee_category === 'KNOWLEDGE_WORKER' ? 'knowledge_worker' :
                          employee.employee_category === 'C_SUITE' ? 'c_suite' : 'normal'
      };
      
      const directResponse = await fetch('http://127.0.0.1:8000/calculate_mtd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(directCalculationData),
      });
      
      if (!directResponse.ok) {
        throw new Error(`Direct Python call failed: ${directResponse.status}`);
      }
      
      const directResult = await directResponse.json();
      console.log('✅ Direct Python result:', directResult);
      
      // Test 2: Statutory deductions calculation (which now uses direct Python call)
      console.log('📊 Test 2: Statutory deductions calculation');
      const statutoryResult = await calculateStatutoryDeductions({
        grossPay: employee.basic_salary || 0,
        basicSalary: employee.basic_salary || 0,
        employee: {
          id: employee.id,
          employee_id: employee.employee_id || '',
          full_name: employee.full_name,
          basic_salary: employee.basic_salary || 0,
          department: employee.department || '',
          job_title: employee.job_title || '',
          employment_type: employee.employment_type || 'Permanent',
          email: employee.email || '',
          date_of_birth: employee.date_of_birth || '',
          nationality: employee.nationality || 'Malaysian',
          epf_rate: employee.epf_rate || 11,
          hrdc_rate: 1.0,
          socso_category: 'category_1',
          hire_date: new Date().toISOString().split('T')[0],
          // Add other required fields
          tax_category: employee.tax_category || 'KA1',
          employee_category: (employee.employee_category === 'RESIDENT' ? 'normal' : 
                             employee.employee_category === 'NON_RESIDENT' ? 'non_resident' :
                             employee.employee_category === 'REP' ? 'rep' :
                             employee.employee_category === 'KNOWLEDGE_WORKER' ? 'knowledge_worker' :
                             employee.employee_category === 'C_SUITE' ? 'c_suite' : 'normal') as 'normal' | 'non_resident' | 'rep' | 'knowledge_worker' | 'c_suite',
          is_married: employee.is_married || false,
          spouse_is_working: employee.spouse_is_working || false,
          number_of_children: employee.number_of_children || 0,
          children_count: employee.children_count || 0,
          remaining_months: employee.remaining_months || 11,
          ytd_salary: employee.ytd_income || 0,
          ytd_mtd: employee.ytd_mtd || 0,
          months_worked: employee.months_worked || 0,
          epf_accumulated_ytd: employee.ytd_epf_employee || 0,
          epf_monthly_contribution: employee.epf_monthly_contribution || 0,
          zakat_accumulated_ytd: employee.ytd_zakat || 0,
          zakat_current_month: employee.zakat_current_month || 0
        }
      });
      
      console.log('✅ Statutory deductions result:', statutoryResult);
      
      // Compare results
      const directMtd = directResult.mtd_final || 0;
      const statutoryMtd = statutoryResult.mtd || 0;
      
      const isConsistent = Math.abs(directMtd - statutoryMtd) < 0.01; // Allow small floating point differences
      const isPythonResponseValid = directResult.mtd_final !== undefined && directResult.mtd_final !== null;
      
      const testResult = {
        directPythonResult: directResult,
        statutoryDeductionsResult: statutoryResult,
        directMtd,
        statutoryMtd,
        isConsistent,
        isPythonResponseValid,
        success: isConsistent && isPythonResponseValid
      };
      
      setTestResults(testResult);
      
      if (testResult.success) {
        toast({
          title: "MTD Integration Test Passed",
          description: "Both calculation paths return consistent results.",
        });
      } else {
        toast({
          title: "MTD Integration Test Failed",
          description: "Check console for details.",
          variant: "destructive",
        });
      }
      
    } catch (error) {
      console.error('❌ MTD integration test failed:', error);
      setTestResults({
        directPythonResult: null,
        statutoryDeductionsResult: null,
        directMtd: 0,
        statutoryMtd: 0,
        isConsistent: false,
        isPythonResponseValid: false,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      toast({
        title: "MTD Integration Test Failed",
        description: "Check console for details.",
        variant: "destructive",
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TestTube className="h-5 w-5" />
            MTD Integration Test
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{employee.full_name}</p>
              <p className="text-sm text-muted-foreground">
                {employee.employee_category} • {employee.tax_category}
              </p>
            </div>
            
            <Button
              onClick={runMTDTest}
              disabled={isTesting}
              className="flex items-center gap-2"
            >
              <Calculator className="h-4 w-4" />
              {isTesting ? 'Testing...' : 'Run MTD Test'}
            </Button>
          </div>

          {testResults && (
            <>
              <Separator />
              
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  {testResults.success ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-600" />
                  )}
                  <span className="font-medium">
                    {testResults.success ? 'Test Passed' : 'Test Failed'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-muted p-3 rounded-lg">
                    <p className="text-sm text-muted-foreground">Direct MTD</p>
                    <p className="text-lg font-bold">RM {testResults.directMtd.toFixed(2)}</p>
                  </div>
                  <div className="bg-muted p-3 rounded-lg">
                    <p className="text-sm text-muted-foreground">Statutory MTD</p>
                    <p className="text-lg font-bold">RM {testResults.statutoryMtd.toFixed(2)}</p>
                  </div>
                  <div className="bg-muted p-3 rounded-lg">
                    <p className="text-sm text-muted-foreground">Python Response MTD</p>
                    <p className="text-lg font-bold">RM {testResults.directMtd.toFixed(2)}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={testResults.isConsistent ? "default" : "destructive"}>
                      {testResults.isConsistent ? "✓" : "✗"} MTD Values Match
                    </Badge>
                    <Badge variant={testResults.isPythonResponseValid ? "default" : "destructive"}>
                      {testResults.isPythonResponseValid ? "✓" : "✗"} Python Response Valid
                    </Badge>
                  </div>
                </div>

                {testResults.directPythonResult && (
                  <div className="bg-green-50 p-3 rounded-lg">
                    <h4 className="font-semibold text-green-700 mb-2">Python Response Details:</h4>
                    <pre className="text-xs text-green-600 overflow-auto">
                      {JSON.stringify(testResults.directPythonResult, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}; 