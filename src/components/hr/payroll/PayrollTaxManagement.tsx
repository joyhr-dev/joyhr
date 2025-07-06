
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaxCalculatorWidget } from "./TaxCalculatorWidget";
import { 
  Calculator, 
  FileText, 
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface PayrollTaxManagementProps {
  user: User;
}

export const PayrollTaxManagement = ({ user }: PayrollTaxManagementProps) => {
  const [activeTab, setActiveTab] = useState("calculator");

  // Mock data for demonstration
  const taxSummary = {
    totalEmployees: 245,
    totalMTD: 89750.50,
    avgMTDPerEmployee: 366.33,
    complianceStatus: "compliant"
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Payroll Tax Management</h2>
          <p className="text-gray-600">Malaysian MTD/PCB calculation and compliance management</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="flex items-center space-x-1">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span>LHDN 2025 Compliant</span>
          </Badge>
          <Badge variant="secondary">
            Budget 2025 Updated
          </Badge>
        </div>
      </div>

      {/* Tax Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{taxSummary.totalEmployees}</div>
            <p className="text-xs text-muted-foreground">
              Active payroll
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total MTD/PCB</CardTitle>
            <Calculator className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">RM {taxSummary.totalMTD.toLocaleString('en-MY', { minimumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground">
              Current month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average MTD</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">RM {taxSummary.avgMTDPerEmployee.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Per employee
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Status</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Compliant</div>
            <p className="text-xs text-muted-foreground">
              LHDN 2025 standards
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="calculator">Tax Calculator</TabsTrigger>
          <TabsTrigger value="bulk">Bulk Processing</TabsTrigger>
          <TabsTrigger value="reports">Tax Reports</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="calculator" className="mt-6">
          <TaxCalculatorWidget user={user} />
        </TabsContent>

        <TabsContent value="bulk" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>Bulk Tax Processing</span>
              </CardTitle>
              <CardDescription>Process MTD/PCB calculations for multiple employees</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">Bulk Processing</p>
                <p className="mb-4">Upload employee data to calculate MTD/PCB for multiple employees simultaneously</p>
                <Button variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Upload Employee Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>Tax Reports</span>
              </CardTitle>
              <CardDescription>Generate comprehensive tax reports and summaries</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4">
                  <h4 className="font-medium mb-2">Monthly MTD Summary</h4>
                  <p className="text-sm text-gray-600 mb-4">Detailed breakdown of monthly tax deductions by department</p>
                  <Button variant="outline" size="sm">Generate Report</Button>
                </Card>
                
                <Card className="p-4">
                  <h4 className="font-medium mb-2">Annual Tax Projection</h4>
                  <p className="text-sm text-gray-600 mb-4">Projected annual tax liability and planning insights</p>
                  <Button variant="outline" size="sm">Generate Report</Button>
                </Card>
                
                <Card className="p-4">
                  <h4 className="font-medium mb-2">Relief Utilization</h4>
                  <p className="text-sm text-gray-600 mb-4">Analysis of tax relief claims and optimization opportunities</p>
                  <Button variant="outline" size="sm">Generate Report</Button>
                </Card>
                
                <Card className="p-4">
                  <h4 className="font-medium mb-2">Compliance Report</h4>
                  <p className="text-sm text-gray-600 mb-4">LHDN compliance status and audit trail</p>
                  <Button variant="outline" size="sm">Generate Report</Button>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5" />
                <span>Compliance Dashboard</span>
              </CardTitle>
              <CardDescription>Monitor LHDN compliance and regulatory requirements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Compliance Status */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-green-800">Tax Calculations</span>
                    </div>
                    <p className="text-sm text-green-700">All calculations compliant with LHDN 2025 standards</p>
                  </div>
                  
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-green-800">Relief Limits</span>
                    </div>
                    <p className="text-sm text-green-700">Budget 2025 relief limits properly applied</p>
                  </div>
                  
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-green-800">Documentation</span>
                    </div>
                    <p className="text-sm text-green-700">Audit trail and documentation complete</p>
                  </div>
                </div>

                {/* Key Updates */}
                <div>
                  <h4 className="font-medium mb-4">Budget 2025 Key Updates Applied</h4>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <p className="font-medium text-sm">Education Relief: RM7,000 → RM8,000</p>
                        <p className="text-xs text-gray-600">Increased limit for education expenses</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <p className="font-medium text-sm">Medical Relief: Enhanced coverage up to RM10,000</p>
                        <p className="text-xs text-gray-600">Expanded medical expenses coverage</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <p className="font-medium text-sm">Life Insurance: RM6,000 → RM7,000</p>
                        <p className="text-xs text-gray-600">Increased life insurance relief limit</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <p className="font-medium text-sm">EV Charging Relief: New RM2,500 limit</p>
                        <p className="text-xs text-gray-600">New relief for electric vehicle charging facilities</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
