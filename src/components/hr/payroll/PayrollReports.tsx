
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { 
  FileText, 
  Download, 
  Calendar,
  BarChart3,
  Users,
  Calculator
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface PayrollReportsProps {
  user: User;
}

export const PayrollReports = ({ user }: PayrollReportsProps) => {
  const [selectedPeriod, setSelectedPeriod] = useState("2024-12");
  const [selectedReports, setSelectedReports] = useState<string[]>([]);
  const { toast } = useToast();

  const standardReports = [
    {
      id: "payroll_summary",
      name: "Payroll Summary Report",
      description: "Overall payroll summary with totals and breakdowns",
      icon: BarChart3,
      category: "Summary"
    },
    {
      id: "employee_payslips",
      name: "Employee Pay Slips",
      description: "Individual pay slips for all employees",
      icon: FileText,
      category: "Employee"
    },
    {
      id: "department_breakdown",
      name: "Department Breakdown",
      description: "Payroll costs by department",
      icon: Users,
      category: "Analysis"
    },
    {
      id: "statutory_report",
      name: "Statutory Deductions Report",
      description: "EPF, SOCSO, EIS, and tax deductions",
      icon: Calculator,
      category: "Statutory"
    },
    {
      id: "overtime_report",
      name: "Overtime Analysis",
      description: "Overtime hours and payments analysis",
      icon: Calendar,
      category: "Analysis"
    },
    {
      id: "leave_impact",
      name: "Leave Impact Report",
      description: "Impact of leave on payroll calculations",
      icon: Calendar,
      category: "Analysis"
    },
    {
      id: "cost_center",
      name: "Cost Center Report",
      description: "Payroll costs allocated by cost centers",
      icon: BarChart3,
      category: "Financial"
    },
    {
      id: "tax_summary",
      name: "Tax Summary Report",
      description: "Tax deductions and employer contributions",
      icon: Calculator,
      category: "Statutory"
    },
    {
      id: "bank_transfer",
      name: "Bank Transfer Summary",
      description: "Summary of bank transfers for verification",
      icon: Download,
      category: "Financial"
    }
  ];

  const reportCategories = [...new Set(standardReports.map(report => report.category))];

  const handleReportSelection = (reportId: string, checked: boolean) => {
    if (checked) {
      setSelectedReports(prev => [...prev, reportId]);
    } else {
      setSelectedReports(prev => prev.filter(id => id !== reportId));
    }
  };

  const selectAllReports = () => {
    setSelectedReports(standardReports.map(report => report.id));
  };

  const clearSelection = () => {
    setSelectedReports([]);
  };

  const generateSelectedReports = () => {
    if (selectedReports.length === 0) {
      toast({
        title: "No Reports Selected",
        description: "Please select at least one report to generate.",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Reports Generated",
      description: `${selectedReports.length} report(s) have been generated successfully.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Report Generation Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Standard Payroll Reports</span>
          </CardTitle>
          <CardDescription>Select and generate comprehensive payroll reports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <label className="text-sm font-medium">Report Period:</label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2024-12">December 2024</SelectItem>
                  <SelectItem value="2024-11">November 2024</SelectItem>
                  <SelectItem value="2024-10">October 2024</SelectItem>
                  <SelectItem value="2024-q4">Q4 2024</SelectItem>
                  <SelectItem value="2024-ytd">Year to Date 2024</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={selectAllReports}>
                Select All
              </Button>
              <Button variant="outline" onClick={clearSelection}>
                Clear Selection
              </Button>
              <Button onClick={generateSelectedReports} disabled={selectedReports.length === 0}>
                <Download className="w-4 h-4 mr-2" />
                Generate Reports ({selectedReports.length})
              </Button>
            </div>
          </div>

          {/* Reports by Category */}
          <div className="space-y-6">
            {reportCategories.map(category => (
              <div key={category}>
                <h3 className="text-lg font-medium mb-3 text-gray-900">{category} Reports</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {standardReports
                    .filter(report => report.category === category)
                    .map(report => {
                      const IconComponent = report.icon;
                      return (
                        <div 
                          key={report.id} 
                          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                            selectedReports.includes(report.id) 
                              ? 'border-blue-500 bg-blue-50' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => handleReportSelection(report.id, !selectedReports.includes(report.id))}
                        >
                          <div className="flex items-start space-x-3">
                            <Checkbox 
                              checked={selectedReports.includes(report.id)}
                              onChange={(checked) => handleReportSelection(report.id, checked)}
                            />
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <IconComponent className="w-4 h-4 text-gray-600" />
                                <h4 className="font-medium text-sm">{report.name}</h4>
                              </div>
                              <p className="text-xs text-gray-500">{report.description}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Report Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Generate commonly used report combinations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant="outline" 
              className="h-20 flex flex-col"
              onClick={() => {
                setSelectedReports(['payroll_summary', 'employee_payslips', 'statutory_report']);
                generateSelectedReports();
              }}
            >
              <FileText className="w-6 h-6 mb-2" />
              <span className="text-center">Monthly Package</span>
              <span className="text-xs text-gray-500">Summary + Pay Slips + Statutory</span>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-20 flex flex-col"
              onClick={() => {
                setSelectedReports(['statutory_report', 'tax_summary', 'bank_transfer']);
                generateSelectedReports();
              }}
            >
              <Calculator className="w-6 h-6 mb-2" />
              <span className="text-center">Compliance Package</span>
              <span className="text-xs text-gray-500">All statutory reports</span>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-20 flex flex-col"
              onClick={() => {
                setSelectedReports(['department_breakdown', 'cost_center', 'overtime_report']);
                generateSelectedReports();
              }}
            >
              <BarChart3 className="w-6 h-6 mb-2" />
              <span className="text-center">Analysis Package</span>
              <span className="text-xs text-gray-500">Department + Cost + Overtime</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
