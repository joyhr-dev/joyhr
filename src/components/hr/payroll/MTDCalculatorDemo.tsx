import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calculator, Database, Settings, Users, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { EnhancedMTDCalculator } from './EnhancedMTDCalculator';
import { MTDCalculationInputForm } from './MTDCalculationInputForm';
import { EnhancedMTDService, type EmployeeForMTD } from '@/services/payroll/enhanced-mtd-service';

export const MTDCalculatorDemo: React.FC = () => {
  const [employees, setEmployees] = useState<EmployeeForMTD[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeForMTD | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [calculationResults, setCalculationResults] = useState<any[]>([]);
  const { toast } = useToast();

  // Sample employee data for demo
  const sampleEmployees: EmployeeForMTD[] = [
    {
      id: '1',
      full_name: 'Ahmad bin Abdullah',
      basic_salary: 5000,
      monthly_allowance: 500,
      employee_category: 'RESIDENT',
      tax_category: 'KA1',
      nationality: 'Malaysian',
      date_of_birth: '1985-03-15',
      is_married: true,
      spouse_is_working: false,
      number_of_children: 2,
      company_id: 'demo-company',
      ytd_income: 45000,
      ytd_epf_employee: 4500,
      ytd_mtd: 0,
      ytd_zakat: 0,
      months_worked: 4,
    },
    {
      id: '2',
      full_name: 'Sarah Tan Li Ming',
      basic_salary: 8000,
      monthly_allowance: 800,
      employee_category: 'RESIDENT',
      tax_category: 'KA2',
      nationality: 'Malaysian',
      date_of_birth: '1990-07-22',
      is_married: true,
      spouse_is_working: true,
      number_of_children: 1,
      company_id: 'demo-company',
      ytd_income: 72000,
      ytd_epf_employee: 7200,
      ytd_mtd: 1200,
      ytd_zakat: 500,
      months_worked: 8,
    },
    {
      id: '3',
      full_name: 'John Smith',
      basic_salary: 12000,
      monthly_allowance: 1200,
      employee_category: 'NON_RESIDENT',
      tax_category: 'KA3',
      nationality: 'British',
      date_of_birth: '1982-11-08',
      is_married: false,
      spouse_is_working: false,
      number_of_children: 0,
      company_id: 'demo-company',
      ytd_income: 108000,
      ytd_epf_employee: 10800,
      ytd_mtd: 2400,
      ytd_zakat: 0,
      months_worked: 8,
    },
  ];

  useEffect(() => {
    setEmployees(sampleEmployees);
    setSelectedEmployee(sampleEmployees[0]);
  }, []);

  const handleCalculationComplete = (result: any) => {
    setCalculationResults(prev => [...prev, result]);
    toast({
      title: "Calculation Complete",
      description: `MTD calculated: RM ${result.total_mtd.toFixed(2)}`,
    });
  };

  const handleBulkCalculate = async () => {
    setIsLoading(true);
    try {
      const results = [];
      
      for (const employee of employees) {
        const result = await EnhancedMTDService.calculateComprehensiveMTD(employee);
        results.push({
          employee: employee.full_name,
          ...result
        });
      }
      
      setCalculationResults(results);
      toast({
        title: "Bulk Calculation Complete",
        description: `Calculated MTD for ${employees.length} employees`,
      });
    } catch (error) {
      console.error('Error in bulk calculation:', error);
      toast({
        title: "Bulk Calculation Error",
        description: "Failed to calculate MTD for all employees",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const clearResults = () => {
    setCalculationResults([]);
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">MTD Calculator Demo</h1>
          <p className="text-muted-foreground">
            Test the enhanced MTD calculation with custom input fields
          </p>
        </div>
        <Badge variant="outline" className="flex items-center gap-1">
          <Calculator className="h-4 w-4" />
          Python MTD Engine
        </Badge>
      </div>

      <Tabs defaultValue="individual" className="space-y-4">
        <TabsList>
          <TabsTrigger value="individual" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Individual Calculator
          </TabsTrigger>
          <TabsTrigger value="bulk" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Bulk Calculator
          </TabsTrigger>
          <TabsTrigger value="results" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Results ({calculationResults.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="individual" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Individual MTD Calculator
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedEmployee && (
                <EnhancedMTDCalculator
                  employee={selectedEmployee}
                  onCalculationComplete={handleCalculationComplete}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bulk" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Bulk MTD Calculator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {employees.map((employee) => (
                  <Card key={employee.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <h4 className="font-medium">{employee.full_name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {employee.employee_category} • {employee.tax_category}
                        </p>
                        <p className="text-sm">
                          Basic: RM {employee.basic_salary?.toLocaleString()}
                        </p>
                        <p className="text-sm">
                          YTD Income: RM {employee.ytd_income?.toLocaleString()}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Separator />

              <div className="flex items-center gap-2">
                <Button
                  onClick={handleBulkCalculate}
                  disabled={isLoading}
                  className="flex items-center gap-2"
                >
                  <Calculator className="h-4 w-4" />
                  {isLoading ? 'Calculating...' : 'Calculate All MTD'}
                </Button>
                
                {calculationResults.length > 0 && (
                  <Button variant="outline" onClick={clearResults}>
                    Clear Results
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="results" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Calculation Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              {calculationResults.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calculator className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No calculation results yet.</p>
                  <p className="text-sm">Use the individual or bulk calculator to generate results.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {calculationResults.map((result, index) => (
                    <Card key={index}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="font-medium">
                              {result.employee_name || result.employee || `Employee ${index + 1}`}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {result.employee_category_used} • {result.tax_bracket_used}
                            </p>
                          </div>
                          <Badge variant="outline">
                            RM {result.total_mtd?.toFixed(2) || '0.00'}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Gross Monthly</p>
                            <p className="font-medium">RM {result.gross_monthly_income?.toFixed(2) || '0.00'}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Annual Income</p>
                            <p className="font-medium">RM {result.estimated_annual_income?.toLocaleString() || '0'}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Normal MTD</p>
                            <p className="font-medium">RM {result.normal_mtd?.toFixed(2) || '0.00'}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Additional MTD</p>
                            <p className="font-medium">RM {result.additional_mtd?.toFixed(2) || '0.00'}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}; 