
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
  Database,
  Server,
  Code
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
      title: "Python Server Configuration",
      description: "Configure your Python MTD calculation server settings.",
    });
  };

  const handleConfigureCalculator = () => {
    toast({
      title: "Configuration Updated",
      description: "Python server connection has been configured successfully.",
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
      description: "Tax calculation results from Python server are being prepared for download.",
    });
  };

  const handleGenerateReport = (reportType: string) => {
    toast({
      title: "Report Generated",
      description: `${reportType} report has been generated successfully using Python server data.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Malaysian Tax Calculator & Management</h2>
          <p className="text-gray-600 mt-1">Complete MTD/PCB calculation system powered by Python server</p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="flex items-center space-x-1">
            <Server className="w-4 h-4 text-blue-500" />
            <span>Python Server</span>
          </Badge>
          <Badge variant="secondary" className="flex items-center space-x-1">
            <Code className="w-4 h-4" />
            <span>External Calculation</span>
          </Badge>
          <Button variant="outline" size="sm" onClick={handleEditCalculator}>
            <Settings className="w-4 h-4 mr-2" />
            Configure Server
          </Button>
        </div>
      </div>

      {/* Prominent Python Server Notice */}
      <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Server className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-xl text-blue-900">Python-Powered MTD/PCB Calculator</CardTitle>
                <CardDescription className="text-blue-700">
                  All MTD calculations are now handled by your Python server. Employee data is extracted from this app.
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className="bg-orange-100 text-orange-800 border-orange-300">
                External Server
              </Badge>
              <Button variant="outline" size="sm" onClick={handleConfigureCalculator}>
                <Settings className="w-4 h-4 mr-2" />
                Test Connection
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-white rounded-lg border">
              <div className="flex items-center space-x-2 mb-2">
                <Database className="w-5 h-5 text-green-600" />
                <span className="font-medium">Data Extraction</span>
              </div>
              <p className="text-sm text-gray-600">Employee data extracted from current app database</p>
            </div>
            <div className="p-4 bg-white rounded-lg border">
              <div className="flex items-center space-x-2 mb-2">
                <Server className="w-5 h-5 text-blue-600" />
                <span className="font-medium">Python Processing</span>
              </div>
              <p className="text-sm text-gray-600">MTD calculations processed by your Python server</p>
            </div>
            <div className="p-4 bg-white rounded-lg border">
              <div className="flex items-center space-x-2 mb-2">
                <CheckCircle className="w-5 h-5 text-purple-600" />
                <span className="font-medium">Result Integration</span>
              </div>
              <p className="text-sm text-gray-600">Results integrated back into payroll system</p>
            </div>
          </div>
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
              Ready for Python processing
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total MTD/PCB</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">RM {taxSummary.totalMTD.toLocaleString('en-MY', { minimumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground">
              Calculated by Python server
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
            <CardTitle className="text-sm font-medium">Server Status</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Connected</div>
            <p className="text-xs text-muted-foreground">
              Python server active
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Management Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="calculator">Python Calculator</TabsTrigger>
          <TabsTrigger value="bulk">Bulk Processing</TabsTrigger>
          <TabsTrigger value="brackets">Tax Reference</TabsTrigger>
          <TabsTrigger value="reports">Tax Reports</TabsTrigger>
          <TabsTrigger value="compliance">Server Status</TabsTrigger>
        </TabsList>

        <TabsContent value="calculator" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Server className="w-5 h-5" />
                <span>Python-Powered Tax Calculator</span>
              </CardTitle>
              <CardDescription>Calculate MTD/PCB using your Python server with employee data from this app</CardDescription>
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
                <span>Bulk Tax Processing via Python Server</span>
              </CardTitle>
              <CardDescription>Process MTD/PCB calculations for multiple employees using Python calculation engine</CardDescription>
            </CardHeader>
            <CardContent>
              <PayrollMTDCalculator 
                employees={employees}
                onMTDCalculated={(results) => {
                  console.log('Python MTD Results:', results);
                  toast({
                    title: "Bulk MTD Calculation Complete",
                    description: `Successfully calculated MTD for ${results.length} employees using Python server.`,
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
                  <h4 className="font-medium">Download Python Results</h4>
                  <p className="text-sm text-gray-600">Export MTD/PCB results calculated by Python server</p>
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
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="w-5 h-5" />
                <span>Tax Brackets Reference</span>
              </CardTitle>
              <CardDescription>View tax brackets for reference - actual calculations are done by Python server</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-2 text-yellow-800 mb-2">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="font-medium">Reference Only</span>
                </div>
                <p className="text-sm text-yellow-700">
                  Tax brackets shown here are for reference only. All calculations are now performed by your Python server.
                </p>
              </div>
              <TaxBracketManagement />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>Tax Reports (Python Server Data)</span>
              </CardTitle>
              <CardDescription>Generate comprehensive tax reports using Python server calculation results</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4 hover:shadow-md transition-shadow">
                  <h4 className="font-medium mb-2">Python MTD Summary</h4>
                  <p className="text-sm text-gray-600 mb-4">Detailed breakdown of Python-calculated monthly tax deductions</p>
                  <Button variant="outline" size="sm" onClick={() => handleGenerateReport("Python MTD Summary")}>
                    Generate Report
                  </Button>
                </Card>
                
                <Card className="p-4 hover:shadow-md transition-shadow">
                  <h4 className="font-medium mb-2">Annual Tax Projection</h4>
                  <p className="text-sm text-gray-600 mb-4">Projected annual tax liability using Python calculations</p>
                  <Button variant="outline" size="sm" onClick={() => handleGenerateReport("Annual Tax Projection")}>
                    Generate Report
                  </Button>
                </Card>
                
                <Card className="p-4 hover:shadow-md transition-shadow">
                  <h4 className="font-medium mb-2">Python Server Performance</h4>
                  <p className="text-sm text-gray-600 mb-4">Analysis of Python server calculation performance and accuracy</p>
                  <Button variant="outline" size="sm" onClick={() => handleGenerateReport("Python Server Performance")}>
                    Generate Report
                  </Button>
                </Card>
                
                <Card className="p-4 hover:shadow-md transition-shadow">
                  <h4 className="font-medium mb-2">LHDN Compliance Report</h4>
                  <p className="text-sm text-gray-600 mb-4">Compliance status based on Python server calculations</p>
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
                <Server className="w-5 h-5" />
                <span>Python Server Status & Compliance</span>
              </CardTitle>
              <CardDescription>Monitor Python server status and calculation compliance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Server Status */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-green-800">Python Server Active</span>
                    </div>
                    <p className="text-sm text-green-700">MTD calculations are handled by your Python server</p>
                  </div>
                  
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <Database className="w-5 h-5 text-blue-600" />
                      <span className="font-medium text-blue-800">Data Integration</span>
                    </div>
                    <p className="text-sm text-blue-700">Employee data extracted from app database</p>
                  </div>
                  
                  <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <Code className="w-5 h-5 text-purple-600" />
                      <span className="font-medium text-purple-800">External Processing</span>
                    </div>
                    <p className="text-sm text-purple-700">All calculations performed externally</p>
                  </div>
                </div>

                {/* Python Server Benefits */}
                <div>
                  <h4 className="font-medium mb-4 flex items-center">
                    <Server className="w-4 h-4 mr-2" />
                    Python Server Integration Benefits
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                        <div>
                          <p className="font-medium text-sm">Custom Calculation Logic</p>
                          <p className="text-xs text-gray-600">Implement your own MTD calculation algorithms</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                        <div>
                          <p className="font-medium text-sm">Real-time Processing</p>
                          <p className="text-xs text-gray-600">Immediate MTD calculations via API calls</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                        <div>
                          <p className="font-medium text-sm">Data Separation</p>
                          <p className="text-xs text-gray-600">Clean separation between data and calculation logic</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div>
                          <p className="font-medium text-sm">Independent Updates</p>
                          <p className="text-xs text-gray-600">Update calculation logic without app changes</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div>
                          <p className="font-medium text-sm">Scalable Processing</p>
                          <p className="text-xs text-gray-600">Handle large employee datasets efficiently</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div>
                          <p className="font-medium text-sm">Error Isolation</p>
                          <p className="text-xs text-gray-600">Calculation errors don't affect main application</p>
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
