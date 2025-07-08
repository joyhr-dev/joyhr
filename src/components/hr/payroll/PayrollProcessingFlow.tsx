import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { PayrollRunCreation } from "./PayrollRunCreation";
import { EmployeeSelectionGrid } from "./EmployeeSelectionGrid";
import { PayrollCalculationEngine } from "./PayrollCalculationEngine";
import { PayrollPreviewTable } from "./PayrollPreviewTable";
import { PayrollProgressSteps, ProcessingStep } from "./components/PayrollProgressSteps";
import { CheckCircle, Clock, ArrowRight, Download, FileText } from "lucide-react";
import { AppUser } from "@/types/user";
import { useCompanyData } from "@/hooks/useCompanyData";
import { useReportExport } from "@/utils/reportExports";
import { Employee, AllowanceType, PayrollEntry } from "@/types/payroll";
import { PayrollService } from "@/services/payrollService";

interface PayrollProcessingFlowProps {
  user: AppUser;
}

export const PayrollProcessingFlow = ({ user }: PayrollProcessingFlowProps) => {
  const { toast } = useToast();
  const { currentCompany } = useCompanyData();
  const { exportReport } = useReportExport();
  
  const [currentStep, setCurrentStep] = useState<ProcessingStep>('create');
  const [payrollRunId, setPayrollRunId] = useState<string>('');
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeData, setSelectedEmployeeData] = useState<Employee[]>([]);
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntry[]>([]);
  const [allowanceTypes, setAllowanceTypes] = useState<AllowanceType[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);

  const companyId = currentCompany?.id;

  useEffect(() => {
    const fetchAllowanceTypes = async () => {
      if (!companyId) return;
      
      try {
        const data = await PayrollService.getAllowanceTypes(companyId);
        setAllowanceTypes(data);
      } catch (error) {
        console.error('Error fetching allowance types:', error);
      }
    };

    fetchAllowanceTypes();
  }, [companyId]);

  useEffect(() => {
    if (selectedEmployees.length > 0 && allEmployees.length > 0) {
      const selectedData = allEmployees.filter(emp => selectedEmployees.includes(emp.id));
      setSelectedEmployeeData(selectedData);
    }
  }, [selectedEmployees, allEmployees]);

  const handleRunCreated = (runId: string) => {
    setPayrollRunId(runId);
    setCurrentStep('select');
  };

  const handleEmployeesLoaded = (employees: Employee[]) => {
    setAllEmployees(employees);
  };

  const handleSelectionChange = (employeeIds: string[]) => {
    setSelectedEmployees(employeeIds);
  };

  const handleCalculationComplete = (entries: PayrollEntry[]) => {
    setPayrollEntries(entries);
    setIsCalculating(false);
    setCurrentStep('preview');
  };

  const handleEntriesUpdate = (entries: PayrollEntry[]) => {
    setPayrollEntries(entries);
  };

  const handleProceedToCalculation = () => {
    if (selectedEmployees.length === 0) {
      toast({
        title: "No Employees Selected",
        description: "Please select at least one employee to proceed.",
        variant: "destructive"
      });
      return;
    }
    setIsCalculating(true);
    setCurrentStep('calculate');
  };

  const handleProcessPayroll = async () => {
    setIsProcessing(true);
    try {
      const payrollEntriesToInsert = payrollEntries.map(entry => ({
        payroll_run_id: payrollRunId,
        employee_id: entry.employee_id,
        basic_salary: entry.basic_salary,
        commission: entry.commission,
        bonus: entry.bonus,
        overtime_amount: entry.overtime_amount,
        allowances: entry.allowances,
        deductions: entry.deductions,
        statutory_deductions: entry.statutory_deductions,
        gross_pay: entry.gross_pay,
        net_pay: entry.net_pay
      }));

      await PayrollService.savePayrollEntries(payrollEntriesToInsert);
      await PayrollService.updatePayrollRunStatus(payrollRunId, 'processed');

      toast({
        title: "Payroll Processed",
        description: "Payroll has been successfully processed and saved.",
      });

      setCurrentStep('process');
    } catch (error) {
      console.error('Error processing payroll:', error);
      toast({
        title: "Processing Error",
        description: "Failed to process payroll. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadPayslips = async () => {
    try {
      const reportData = {
        title: `Payroll Payslips - ${new Date().toLocaleDateString()}`,
        headers: ['Employee ID', 'Employee Name', 'Department', 'Basic Salary', 'Commission', 'Bonus', 'Overtime', 'Gross Pay', 'EPF', 'SOCSO', 'EIS', 'MTD', 'Net Pay'],
        data: payrollEntries.map(entry => [
          entry.employee_id,
          entry.employee_name,
          entry.department,
          entry.basic_salary,
          entry.commission,
          entry.bonus,
          entry.overtime_amount,
          entry.gross_pay,
          entry.statutory_deductions.epf.toFixed(2),
          entry.statutory_deductions.socso.toFixed(2),
          entry.statutory_deductions.eis.toFixed(2),
          entry.statutory_deductions.mtd.toFixed(2),
          entry.net_pay
        ]),
        summary: {
          'Total Employees': payrollEntries.length,
          'Total Gross Pay': `RM ${payrollEntries.reduce((sum, entry) => sum + entry.gross_pay, 0).toLocaleString()}`,
          'Total Net Pay': `RM ${payrollEntries.reduce((sum, entry) => sum + entry.net_pay, 0).toLocaleString()}`,
          'Total EPF': `RM ${payrollEntries.reduce((sum, entry) => sum + entry.statutory_deductions.epf, 0).toFixed(2)}`,
          'Total SOCSO': `RM ${payrollEntries.reduce((sum, entry) => sum + entry.statutory_deductions.socso, 0).toFixed(2)}`,
          'Total EIS': `RM ${payrollEntries.reduce((sum, entry) => sum + entry.statutory_deductions.eis, 0).toFixed(2)}`,
          'Total MTD': `RM ${payrollEntries.reduce((sum, entry) => sum + entry.statutory_deductions.mtd, 0).toFixed(2)}`
        }
      };

      await exportReport(reportData, 'pdf');
    } catch (error) {
      console.error('Error downloading payslips:', error);
      toast({
        title: "Download Failed",
        description: "Failed to download payslips. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleGenerateReport = async () => {
    try {
      const reportData = {
        title: `Payroll Summary Report - ${new Date().toLocaleDateString()}`,
        headers: ['Employee ID', 'Employee Name', 'Department', 'Gross Pay', 'Total Deductions', 'Net Pay'],
        data: payrollEntries.map(entry => {
          const totalDeductions = Object.values(entry.statutory_deductions).reduce((sum, val) => sum + val, 0) +
                                 Object.values(entry.deductions).reduce((sum, val) => sum + val, 0);
          return [
            entry.employee_id,
            entry.employee_name,
            entry.department,
            entry.gross_pay,
            totalDeductions.toFixed(2),
            entry.net_pay
          ];
        }),
        summary: {
          'Pay Period': `${new Date().toLocaleDateString()}`,
          'Total Employees': payrollEntries.length,
          'Total Gross Pay': `RM ${payrollEntries.reduce((sum, entry) => sum + entry.gross_pay, 0).toLocaleString()}`,
          'Total Net Pay': `RM ${payrollEntries.reduce((sum, entry) => sum + entry.net_pay, 0).toLocaleString()}`,
          'Average Gross Pay': `RM ${(payrollEntries.reduce((sum, entry) => sum + entry.gross_pay, 0) / payrollEntries.length).toFixed(2)}`,
          'Average Net Pay': `RM ${(payrollEntries.reduce((sum, entry) => sum + entry.net_pay, 0) / payrollEntries.length).toFixed(2)}`
        }
      };

      await exportReport(reportData, 'excel');
    } catch (error) {
      console.error('Error generating report:', error);
      toast({
        title: "Report Generation Failed",
        description: "Failed to generate report. Please try again.",
        variant: "destructive"
      });
    }
  };

  if (!companyId) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <Clock className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium mb-2">No Company Selected</h3>
            <p className="text-gray-600">Please select a company to proceed with payroll processing.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PayrollProgressSteps
        currentStep={currentStep}
        payrollRunId={payrollRunId}
        selectedEmployeesCount={selectedEmployees.length}
        payrollEntriesCount={payrollEntries.length}
      />

      {currentStep === 'create' && (
        <PayrollRunCreation
          companyId={companyId}
          onRunCreated={handleRunCreated}
        />
      )}

      {currentStep === 'select' && (
        <div className="space-y-6">
          <EmployeeSelectionGrid
            companyId={companyId}
            selectedEmployees={selectedEmployees}
            onSelectionChange={handleSelectionChange}
            onEmployeesLoaded={handleEmployeesLoaded}
          />
          <div className="flex justify-end">
            <Button onClick={handleProceedToCalculation} disabled={selectedEmployees.length === 0}>
              Proceed to Calculation
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {currentStep === 'calculate' && (
        <div className="space-y-6">
          {isCalculating ? (
            <Card>
              <CardContent className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Clock className="w-12 h-12 mx-auto text-blue-600 mb-4 animate-spin" />
                  <h3 className="text-lg font-medium">Calculating Payroll...</h3>
                  <p className="text-gray-600">Processing {selectedEmployeeData.length} employees</p>
                </div>
              </CardContent>
            </Card>
          ) : null}
          
          <PayrollCalculationEngine
            employees={selectedEmployeeData}
            allowanceTypes={allowanceTypes}
            onCalculationComplete={handleCalculationComplete}
          />
        </div>
      )}

      {currentStep === 'preview' && payrollEntries.length > 0 && (
        <div className="space-y-6">
          <PayrollPreviewTable
            entries={payrollEntries}
            onEntriesUpdate={handleEntriesUpdate}
            allowEditing={true}
          />
          <div className="flex justify-end space-x-4">
            <Button variant="outline" onClick={() => setCurrentStep('select')}>
              Back to Selection
            </Button>
            <Button onClick={handleProcessPayroll} disabled={isProcessing}>
              {isProcessing ? 'Processing...' : 'Process Payroll'}
            </Button>
          </div>
        </div>
      )}

      {currentStep === 'process' && (
        <Card>
          <CardContent className="text-center py-12">
            <CheckCircle className="w-16 h-16 mx-auto text-green-600 mb-4" />
            <h3 className="text-2xl font-bold text-green-600 mb-2">Payroll Processed Successfully!</h3>
            <p className="text-gray-600 mb-6">
              Payroll for {payrollEntries.length} employees has been processed and saved.
            </p>
            <div className="space-x-4">
              <Button variant="outline" onClick={() => window.location.reload()}>
                Start New Payroll
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
