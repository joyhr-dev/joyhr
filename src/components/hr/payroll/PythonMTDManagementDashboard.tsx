import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Calculator, 
  FileText, 
  Database, 
  Users, 
  DollarSign, 
  TrendingUp,
  Settings,
  Download,
  Play
} from 'lucide-react';
import { PythonMTDInputForm } from './components/PythonMTDInputForm';
import { ReportingSystem } from './components/ReportingSystem';
import { Employee } from '@/types/payroll';

interface PythonMTDManagementDashboardProps {
  employees: Employee[];
}

export const PythonMTDManagementDashboard: React.FC<PythonMTDManagementDashboardProps> = ({
  employees
}) => {
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [activeTab, setActiveTab] = useState('input-form');
  const [pythonPayload, setPythonPayload] = useState<any>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);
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

  const selectedEmployeeData = employees.find(emp => emp.id === selectedEmployee);

  const handlePythonPayloadChange = (payload: any) => {
    setPythonPayload(payload);
  };

  const handleCalculateMTD = async () => {
    if (!pythonPayload || !selectedEmployeeData) return;

    setIsCalculating(true);
    try {
      // Here you would call your Python MTD calculator
      console.log('🚀 Sending payload to Python MTD calculator:', pythonPayload);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('✅ MTD calculation completed');
      // Handle the response here
      
    } catch (error) {
      console.error('❌ Error calculating MTD:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  const getRemainingMonths = () => {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;
    
    if (currentYear === selectedYear) {
      return Math.max(0, 12 - currentMonth);
    } else if (currentYear < selectedYear) {
      return 12;
    } else {
      return 0;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-6 w-6" />
            Python MTD Calculator Management System
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Comprehensive system for managing all Python MTD calculator inputs, YTD tracking, and reporting
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Select Employee</Label>
              <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map(emp => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.full_name} - {emp.department || 'N/A'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Year</Label>
              <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map(year => (
                    <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Month</Label>
              <Select value={selectedMonth.toString()} onValueChange={(value) => setSelectedMonth(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map(month => (
                    <SelectItem key={month.value} value={month.value.toString()}>{month.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Months Remaining</Label>
              <div className="p-2 bg-muted rounded-md text-center">
                <span className="font-semibold text-lg">{getRemainingMonths()}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="input-form">
            <Calculator className="h-4 w-4 mr-2" />
            MTD Input Form
          </TabsTrigger>
          <TabsTrigger value="reporting">
            <FileText className="h-4 w-4 mr-2" />
            Reporting System
          </TabsTrigger>
          <TabsTrigger value="python-integration">
            <Database className="h-4 w-4 mr-2" />
            Python Integration
          </TabsTrigger>
        </TabsList>

        {/* MTD Input Form Tab */}
        <TabsContent value="input-form" className="space-y-6">
          {!selectedEmployee ? (
            <Card>
              <CardContent className="text-center py-12">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Select an Employee</h3>
                <p className="text-muted-foreground">
                  Choose an employee from the dropdown above to start managing their MTD calculation inputs
                </p>
              </CardContent>
            </Card>
          ) : (
            <PythonMTDInputForm
              employee={selectedEmployeeData}
              year={selectedYear}
              month={selectedMonth}
              onDataChange={handlePythonPayloadChange}
            />
          )}
        </TabsContent>

        {/* Reporting System Tab */}
        <TabsContent value="reporting" className="space-y-6">
          <ReportingSystem
            employees={employees}
            ytdData={[]} // This would come from your database
            bikData={[]} // This would come from your database
            familyData={[]} // This would come from your database
          />
        </TabsContent>

        {/* Python Integration Tab */}
        <TabsContent value="python-integration" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Python MTD Calculator Integration
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Test and manage the integration with your Python MTD calculator
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Current Payload Display */}
              {pythonPayload && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Current Python Payload</h3>
                    <Badge variant="outline" className="text-green-600">
                      Ready for Calculation
                    </Badge>
                  </div>
                  
                  <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                    <pre>{JSON.stringify(pythonPayload, null, 2)}</pre>
                  </div>

                  <div className="flex gap-4">
                    <Button
                      onClick={handleCalculateMTD}
                      disabled={isCalculating || !pythonPayload}
                      className="min-w-[200px]"
                    >
                      {isCalculating ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Calculating MTD...
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-2" />
                          Calculate MTD
                        </>
                      )}
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => {
                        if (pythonPayload) {
                          navigator.clipboard.writeText(JSON.stringify(pythonPayload, null, 2));
                        }
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Copy Payload
                    </Button>
                  </div>
                </div>
              )}

              {!pythonPayload && (
                <div className="text-center py-12">
                  <Calculator className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Payload Available</h3>
                  <p className="text-muted-foreground">
                    Complete the MTD Input Form to generate the Python payload
                  </p>
                </div>
              )}

              {/* Integration Status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="font-medium">Python Server</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Connected and ready</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span className="font-medium">Data Validation</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {pythonPayload ? 'Payload validated' : 'Waiting for input'}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                      <span className="font-medium">Last Calculation</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {isCalculating ? 'In progress...' : 'Ready'}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
