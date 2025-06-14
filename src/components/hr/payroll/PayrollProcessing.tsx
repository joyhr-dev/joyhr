
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  Calculator, 
  CheckCircle, 
  Clock,
  AlertTriangle,
  Users,
  Calendar
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface PayrollProcessingProps {
  user: User;
}

export const PayrollProcessing = ({ user }: PayrollProcessingProps) => {
  const [selectedPeriod, setSelectedPeriod] = useState("2024-12");
  const [processingStep, setProcessingStep] = useState(0);
  const { toast } = useToast();

  const employees = [
    { id: "1", name: "John Doe", department: "Engineering", basicSalary: 7000, overtime: 500, allowances: 300, deductions: 800, netPay: 7000 },
    { id: "2", name: "Sarah Johnson", department: "Marketing", basicSalary: 6500, overtime: 200, allowances: 400, deductions: 750, netPay: 6350 },
    { id: "3", name: "Mike Chen", department: "Finance", basicSalary: 8000, overtime: 0, allowances: 500, deductions: 900, netPay: 7600 },
  ];

  const processingSteps = [
    { title: "Attendance Integration", description: "Import attendance data and calculate working hours", status: "completed" },
    { title: "Overtime Calculation", description: "Calculate overtime hours and rates", status: "completed" },
    { title: "Leave Deductions", description: "Apply leave deductions and adjustments", status: "processing" },
    { title: "Statutory Calculations", description: "Calculate EPF, SOCSO, EIS, and tax deductions", status: "pending" },
    { title: "Final Verification", description: "Review and verify all calculations", status: "pending" },
  ];

  const handleProcessPayroll = () => {
    toast({
      title: "Payroll Processing Started",
      description: "The payroll for the selected period is being processed.",
    });
    setProcessingStep(1);
  };

  const getStepIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "processing":
        return <Clock className="w-5 h-5 text-yellow-500" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Payroll Period Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>Payroll Processing</span>
          </CardTitle>
          <CardDescription>Process payroll with integrated attendance, overtime, and statutory requirements</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <label className="text-sm font-medium">Select Period:</label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2024-12">December 2024</SelectItem>
                  <SelectItem value="2024-11">November 2024</SelectItem>
                  <SelectItem value="2024-10">October 2024</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleProcessPayroll} className="flex items-center space-x-2">
              <Calculator className="w-4 h-4" />
              <span>Start Processing</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Processing Steps */}
      <Card>
        <CardHeader>
          <CardTitle>Processing Steps</CardTitle>
          <CardDescription>Interconnected calculation process</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {processingSteps.map((step, index) => (
              <div key={index} className="flex items-center space-x-4 p-4 border rounded-lg">
                {getStepIcon(step.status)}
                <div className="flex-1">
                  <p className="font-medium">{step.title}</p>
                  <p className="text-sm text-gray-500">{step.description}</p>
                </div>
                <Badge variant={step.status === "completed" ? "default" : step.status === "processing" ? "secondary" : "outline"}>
                  {step.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Employee Payroll Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5" />
            <span>Employee Payroll Summary</span>
          </CardTitle>
          <CardDescription>Review calculated salaries before finalization</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Department</TableHead>
                <TableHead className="text-right">Basic Salary</TableHead>
                <TableHead className="text-right">Overtime</TableHead>
                <TableHead className="text-right">Allowances</TableHead>
                <TableHead className="text-right">Deductions</TableHead>
                <TableHead className="text-right">Net Pay</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell className="font-medium">{employee.name}</TableCell>
                  <TableCell>{employee.department}</TableCell>
                  <TableCell className="text-right">RM {employee.basicSalary.toLocaleString()}</TableCell>
                  <TableCell className="text-right">RM {employee.overtime.toLocaleString()}</TableCell>
                  <TableCell className="text-right">RM {employee.allowances.toLocaleString()}</TableCell>
                  <TableCell className="text-right">RM {employee.deductions.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-medium">RM {employee.netPay.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Finalization */}
      <Card>
        <CardHeader>
          <CardTitle>Finalize Payroll</CardTitle>
          <CardDescription>Complete the payroll process and generate pay slips</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total employees: {employees.length}</p>
              <p className="text-sm text-gray-600">Total payroll: RM {employees.reduce((sum, emp) => sum + emp.netPay, 0).toLocaleString()}</p>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline">Preview Pay Slips</Button>
              <Button>Finalize & Generate</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
