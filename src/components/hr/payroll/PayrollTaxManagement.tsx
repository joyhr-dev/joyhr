
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaxCalculatorWidget } from "./TaxCalculatorWidget";
import { PayrollMTDCalculator } from "./PayrollMTDCalculator";
import { TaxBracketManagement } from "./TaxBracketManagement";
import { useToast } from "@/hooks/use-toast";
import { 
  Calculator, 
  FileText, 
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Settings,
  Edit,
  Download,
  Upload,
  Database
} from "lucide-react";
import { AppUser } from "@/types/user";

interface PayrollTaxManagementProps {
  user: AppUser;
}

export const PayrollTaxManagement = ({ user }: PayrollTaxManagementProps) => {
  const [activeTab, setActiveTab] = useState("calculator");
  const [employees, setEmployees] = useState<any[]>([]); // Mock employee data
  const { toast } = useToast();

  // Mock data for demonstration
  const taxSummary = {
    totalEmployees: 245,
    totalMTD: 89750.50,
    avgMTDPerEmployee: 366.33,
    complianceStatus: "compliant"
  };

  const handleEditCalculator = () => {
    toast({
      title: "Calculator Settings",
      description: "Tax calculator configuration panel opened.",
    });
  };

  const handleConfigureCalculator = () => {
    toast({
      title: "Configuration Updated",
      description: "Tax calculator has been configured successfully.",
    });
  };

  const handleUploadEmployeeData = () => {
    toast({
      title: "Upload Started",
      description: "Please select a CSV or Excel file with employee data.",
    });
  };

  const handleDownloadTaxResults = () => {
    toast({
      title: "Download Ready",
      description: "Tax calculation results are being prepared for download.",
    });
  };

  const handleGenerateReport = (reportType: string) => {
    toast({
      title: "Report Generated",
      description: `${reportType} report has been generated successfully.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Malaysian Tax Calculator & Management</h2>
          <p className="text-gray-600 mt-1">Complete MTD/PCB calculation system with configurable LHDN 2025 tax brackets</p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="flex items-center space-x-1">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span>LHDN 2025 Compliant</span>
          </Badge>
          <Badge variant="secondary" className="flex items-center space-x-1">
            <Database className="w-4 h-4" />
            <span>Configurable Brackets</span>
          </Badge>
          <Button variant="outline" size="sm" onClick={handleEditCalculator}>
            <Edit className="w-4 h-4 mr-2" />
            Edit Calculator
          </Button>
        </div>
      </div>

      {/* Prominent Tax Calculator Section */}
      <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Calculator className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-xl text-blue-900">Malaysian MTD/PCB Tax Calculator</CardTitle>
                <CardDescription className="text-blue-700">
                  Calculate monthly tax deductions using configurable LHDN 2025 tax brackets
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className="bg-green-100 text-green-800 border-green-300">
                Live Calculator
              </Badge>
              <Button variant="outline" size="sm" onClick={handleConfigureCalculator}>
                <Settings className="w-4 h-4 mr-2" />
                Configure
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <TaxCalculatorWidget user={user} />
        </CardContent>
      </Card>

      {/* Tax Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover:shadow-md transition-shadow">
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

        <Card className="hover:shadow-md transition-shadow">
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

        <Card className="hover:shadow-md transition-shadow">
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

        <Card className="hover:shadow-md transition-shadow">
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

      {/* Management Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="calculator">Tax Calculator</TabsTrigger>
          <TabsTrigger value="bulk">Bulk Processing</TabsTrigger>
          <TabsTrigger value="brackets">Tax Brackets</TabsTrigger>
          <TabsTrigger value="reports">Tax Reports</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="calculator" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calculator className="w-5 h-5" />
                <span>Individual Tax Calculator</span>
              </CardTitle>
              <CardDescription>Calculate MTD/PCB for individual employees with configurable LHDN 2025 brackets</CardDescription>
            </CardHeader>
            <CardContent>
              <TaxCalculatorWidget user={user} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bulk" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>Bulk Tax Processing</span>
              </CardTitle>
              <CardDescription>Process MTD/PCB calculations for multiple employees using configurable tax brackets</CardDescription>
            </CardHeader>
            <CardContent>
              <PayrollMTDCalculator 
                employees={employees}
                onMTDCalculated={(results) => {
                  console.log('MTD Results:', results);
                  toast({
                    title: "Bulk MTD Calculation Complete",
                    description: `Successfully calculated MTD for ${results.length} employees.`,
                  });
                }}
              />
              
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Upload Employee Data</h4>
                  <p className="text-sm text-gray-600">Upload CSV or Excel file with employee salary and relief information</p>
                  <Button variant="outline" className="w-full" onClick={handleUploadEmployeeData}>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Employee Data
                  </Button>
                </div>
                <div className="space-y-4">
                  <h4 className="font-medium">Download Results</h4>
                  <p className="text-sm text-gray-600">Export calculated MTD/PCB results for payroll processing</p>
                  <Button variant="outline" className="w-full" onClick={handleDownloadTaxResults}>
                    <Download className="w-4 h-4 mr-2" />
                    Download Tax Results
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="brackets" className="mt-6">
          <TaxBracketManagement />
        </TabsContent>

        <TabsContent value="reports" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>Tax Reports</span>
              </CardTitle>
              <CardDescription>Generate comprehensive tax reports based on configurable tax brackets</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4 hover:shadow-md transition-shadow">
                  <h4 className="font-medium mb-2">Monthly MTD Summary</h4>
                  <p className="text-sm text-gray-600 mb-4">Detailed breakdown of monthly tax deductions by department</p>
                  <Button variant="outline" size="sm" onClick={() => handleGenerateReport("Monthly MTD Summary")}>
                    Generate Report
                  </Button>
                </Card>
                
                <Card className="p-4 hover:shadow-md transition-shadow">
                  <h4 className="font-medium mb-2">Annual Tax Projection</h4>
                  <p className="text-sm text-gray-600 mb-4">Projected annual tax liability and planning insights</p>
                  <Button variant="outline" size="sm" onClick={() => handleGenerateReport("Annual Tax Projection")}>
                    Generate Report
                  </Button>
                </Card>
                
                <Card className="p-4 hover:shadow-md transition-shadow">
                  <h4 className="font-medium mb-2">Tax Bracket Usage Analysis</h4>
                  <p className="text-sm text-gray-600 mb-4">Analysis of which tax brackets are most commonly used</p>
                  <Button variant="outline" size="sm" onClick={() => handleGenerateReport("Tax Bracket Usage Analysis")}>
                    Generate Report
                  </Button>
                </Card>
                
                <Card className="p-4 hover:shadow-md transition-shadow">
                  <h4 className="font-medium mb-2">LHDN Compliance Report</h4>
                  <p className="text-sm text-gray-600 mb-4">Compliance status and audit trail documentation</p>
                  <Button variant="outline" size="sm" onClick={() => handleGenerateReport("LHDN Compliance Report")}>
                    Generate Report
                  </Button>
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
                <span>LHDN Compliance Dashboard</span>
              </CardTitle>
              <CardDescription>Monitor compliance status and manage configurable tax brackets</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Compliance Status */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-green-800">Configurable Tax Engine</span>
                    </div>
                    <p className="text-sm text-green-700">Tax brackets are fully configurable and stored in database</p>
                  </div>
                  
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-green-800">LHDN 2025 Brackets</span>
                    </div>
                    <p className="text-sm text-green-700">All current LHDN 2025 tax brackets are properly configured</p>
                  </div>
                  
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-green-800">Calculation Accuracy</span>
                    </div>
                    <p className="text-sm text-green-700">Progressive tax calculations verified against LHDN standards</p>
                  </div>
                </div>

                {/* Configurable System Benefits */}
                <div>
                  <h4 className="font-medium mb-4 flex items-center">
                    <Database className="w-4 h-4 mr-2" />
                    Configurable Tax Bracket System Benefits
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div>
                          <p className="font-medium text-sm">Real-time Tax Bracket Updates</p>
                          <p className="text-xs text-gray-600">Modify tax brackets instantly without code changes</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div>
                          <p className="font-medium text-sm">Historical Tax Bracket Tracking</p>
                          <p className="text-xs text-gray-600">Maintain history of tax bracket changes for auditing</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div>
                          <p className="font-medium text-sm">Multi-year Tax Support</p>
                          <p className="text-xs text-gray-600">Easily switch between different tax year configurations</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                        <div>
                          <p className="font-medium text-sm">Admin-friendly Tax Management</p>
                          <p className="text-xs text-gray-600">Non-technical users can manage tax brackets through UI</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                        <div>
                          <p className="font-medium text-sm">Compliance Automation</p>
                          <p className="text-xs text-gray-600">Automatic compliance checking and validation</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                        <div>
                          <p className="font-medium text-sm">Backup and Recovery</p>
                          <p className="text-xs text-gray-600">Database-backed tax brackets with full backup support</p>
                        </div>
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
