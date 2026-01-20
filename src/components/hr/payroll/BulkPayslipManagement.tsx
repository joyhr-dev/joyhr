import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Download, Mail, FileText, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { PayrollService } from "@/services/payrollService";
import { supabase } from "@/integrations/supabase/client";
import { useCompanyContext } from "@/hooks/useUnifiedCompany";
import { PayrollRun, PayrollEntry } from "@/types/payroll";
import { Employee } from "@/types/payroll";
import JSZip from "jszip";
import jsPDF from "jspdf";
import 'jspdf-autotable';
import { PayslipPrintPreview } from "./PayslipPrintPreview";

interface BulkPayslipManagementProps {
  user: {
    id: string;
    role: string;
  };
}

export const BulkPayslipManagement = ({ user }: BulkPayslipManagementProps) => {
  const { toast } = useToast();
  const { currentCompany } = useCompanyContext();
  const [payrollRuns, setPayrollRuns] = useState<PayrollRun[]>([]);
  const [selectedRunId, setSelectedRunId] = useState<string>("");
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntry[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, status: "" });

  // Fetch payroll runs
  useEffect(() => {
    if (currentCompany?.id) {
      fetchPayrollRuns();
    }
  }, [currentCompany]);

  // Fetch payroll entries when run is selected
  useEffect(() => {
    if (selectedRunId && currentCompany?.id) {
      fetchPayrollEntries();
    }
  }, [selectedRunId, currentCompany]);

  const fetchPayrollRuns = async () => {
    if (!currentCompany?.id) return;

    try {
      const runs = await PayrollService.getPayrollRuns(currentCompany.id);
      // Filter to only show processed/approved runs
      const completedRuns = runs.filter(run => 
        run.status === 'calculated' || run.status === 'approved' || run.status === 'paid'
      );
      setPayrollRuns(completedRuns);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to fetch payroll runs: " + error.message,
        variant: "destructive"
      });
    }
  };

  const fetchPayrollEntries = async () => {
    if (!selectedRunId) return;

    setIsLoading(true);
    try {
      const entries = await PayrollService.getPayrollEntries(selectedRunId);
      setPayrollEntries(entries);

      // Fetch employee details
      const employeeIds = entries.map(e => e.employee_id);
      const { data: employeesData, error } = await supabase
        .from('employees')
        .select('*')
        .in('id', employeeIds);

      if (error) throw error;

      setEmployees(employeesData || []);
      // Select all by default
      setSelectedEmployees(new Set(employeeIds));
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to fetch payroll entries: " + error.message,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getSelectedRun = () => {
    return payrollRuns.find(run => run.id === selectedRunId);
  };

  const toggleEmployeeSelection = (employeeId: string) => {
    const newSelection = new Set(selectedEmployees);
    if (newSelection.has(employeeId)) {
      newSelection.delete(employeeId);
    } else {
      newSelection.add(employeeId);
    }
    setSelectedEmployees(newSelection);
  };

  const selectAll = () => {
    const allIds = new Set(payrollEntries.map(e => e.employee_id));
    setSelectedEmployees(allIds);
  };

  const deselectAll = () => {
    setSelectedEmployees(new Set());
  };

  // Generate PDF for a single payslip
  const generatePayslipPDF = async (
    employee: Employee,
    payrollEntry: PayrollEntry,
    templateStyle: string = 'corporate-standard',
    colorScheme: string = 'blue'
  ): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      try {
        const orientation = 'portrait';
        const pageSize = 'a4';
        
        const doc = new jsPDF({
          orientation: orientation,
          unit: 'mm',
          format: pageSize
        });

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        // Company info
        const companyData = currentCompany ? {
          name: currentCompany.name,
          address: currentCompany.address ? 
            `${currentCompany.address}${currentCompany.city ? `, ${currentCompany.city}` : ''}${currentCompany.state ? `, ${currentCompany.state}` : ''}${currentCompany.postcode ? ` ${currentCompany.postcode}` : ''}${currentCompany.country ? `, ${currentCompany.country}` : ''}`.trim() : 
            'Company Address',
          phone: currentCompany.phone || 'N/A',
          email: currentCompany.email || 'N/A',
          logo: currentCompany.logo_url || undefined
        } : undefined;

        const selectedRun = getSelectedRun();
        const payPeriodStart = selectedRun?.pay_period_start || '';
        const payPeriodEnd = selectedRun?.pay_period_end || '';
        const payDate = selectedRun?.pay_date || '';

        // Header
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text('PAYSLIP', 20, 25);

        // Company info
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text(companyData?.name || 'Company Name', 20, 40);
        doc.text(companyData?.address || 'Company Address', 20, 48);
        doc.text(`Tel: ${companyData?.phone || 'N/A'}`, 20, 56);
        doc.text(`Email: ${companyData?.email || 'N/A'}`, 20, 64);

        // Employee info
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Employee Information', 20, 75);
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Name: ${employee.full_name}`, 20, 85);
        doc.text(`Employee ID: ${employee.employee_id}`, 20, 93);
        doc.text(`Department: ${employee.department || 'N/A'}`, 20, 101);
        doc.text(`Position: ${employee.position || 'N/A'}`, 20, 109);
        doc.text(`Pay Period: ${payPeriodStart} to ${payPeriodEnd}`, 20, 117);
        doc.text(`Pay Date: ${payDate}`, 20, 125);

        // Earnings table
        const allowancesTotal = typeof payrollEntry.allowances === 'object' ? 
          Object.values(payrollEntry.allowances).reduce((sum: number, val: any) => sum + (typeof val === 'number' ? val : 0), 0) : 
          (payrollEntry.allowances || 0);
        
        const earningsData = [
          ['Description', 'Amount (RM)'],
          ['Basic Salary', payrollEntry.basic_salary.toFixed(2)],
          ['Overtime', (payrollEntry.overtime_amount || 0).toFixed(2)],
          ['Bonus', (payrollEntry.bonus || 0).toFixed(2)],
          ['Commission', (payrollEntry.commission || 0).toFixed(2)],
          ['Allowances', allowancesTotal.toFixed(2)],
          ['Total Earnings', payrollEntry.gross_pay.toFixed(2)]
        ];

        (doc as any).autoTable({
          head: [earningsData[0]],
          body: earningsData.slice(1),
          startY: 135,
          theme: 'grid',
          headStyles: {
            fillColor: [59, 130, 246],
            textColor: 255,
            fontStyle: 'bold'
          },
          bodyStyles: {
            fontSize: 10
          }
        });

        // Deductions table
        const epfEmployee = payrollEntry.statutory_deductions.epf_employee || 0;
        const epfEmployer = payrollEntry.statutory_deductions.epf_employer || 0;
        const epfTotal = payrollEntry.statutory_deductions.epf || 0;
        const socsoEmployee = payrollEntry.statutory_deductions.socso_employee || 0;
        const socsoEmployer = payrollEntry.statutory_deductions.socso_employer || 0;
        const socsoTotal = payrollEntry.statutory_deductions.socso || 0;
        const eisEmployee = payrollEntry.statutory_deductions.eis_employee || 0;
        const eisEmployer = payrollEntry.statutory_deductions.eis_employer || 0;
        const eisTotal = payrollEntry.statutory_deductions.eis || 0;
        const mtd = payrollEntry.statutory_deductions.mtd || 0;
        const totalDeductions = payrollEntry.gross_pay - payrollEntry.net_pay;

        const deductionsData = [
          ['Description', 'Employee', 'Employer', 'Total'],
          ['EPF', epfEmployee.toFixed(2), epfEmployer.toFixed(2), epfTotal.toFixed(2)],
          ['SOCSO', socsoEmployee.toFixed(2), socsoEmployer.toFixed(2), socsoTotal.toFixed(2)],
          ['EIS', eisEmployee.toFixed(2), eisEmployer.toFixed(2), eisTotal.toFixed(2)],
          ['MTD', mtd.toFixed(2), '-', mtd.toFixed(2)],
          ['Total Deductions', '', '', totalDeductions.toFixed(2)]
        ];

        const earningsTableEnd = (doc as any).lastAutoTable.finalY || 200;
        
        (doc as any).autoTable({
          head: [deductionsData[0]],
          body: deductionsData.slice(1),
          startY: earningsTableEnd + 20,
          theme: 'grid',
          headStyles: {
            fillColor: [59, 130, 246],
            textColor: 255,
            fontStyle: 'bold'
          },
          bodyStyles: {
            fontSize: 10
          }
        });

        // Net pay
        const deductionsTableEnd = (doc as any).lastAutoTable.finalY || 300;
        
        doc.setFillColor(239, 246, 255);
        doc.rect(20, deductionsTableEnd + 20, pageWidth - 40, 30, 'F');
        
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text(`NET PAY: RM ${payrollEntry.net_pay.toFixed(2)}`, 30, deductionsTableEnd + 40);

        // Footer
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text('This is a computer-generated payslip. No signature required.', 20, pageHeight - 20);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, pageHeight - 15);

        const pdfBlob = doc.output('blob');
        resolve(pdfBlob);
      } catch (error) {
        reject(error);
      }
    });
  };

  // Bulk download payslips
  const handleBulkDownload = async () => {
    if (selectedEmployees.size === 0) {
      toast({
        title: "No Selection",
        description: "Please select at least one employee.",
        variant: "destructive"
      });
      return;
    }

    setIsDownloading(true);
    setProgress({ current: 0, total: selectedEmployees.size, status: "Generating payslips..." });

    try {
      const zip = new JSZip();
      const selectedRun = getSelectedRun();
      const runName = selectedRun?.run_name || `Payroll_${selectedRun?.pay_period_start}`;

      let completed = 0;
      for (const employeeId of selectedEmployees) {
        const employee = employees.find(e => e.id === employeeId);
        const entry = payrollEntries.find(e => e.employee_id === employeeId);

        if (employee && entry) {
          try {
            const pdfBlob = await generatePayslipPDF(employee, entry);
            const fileName = `${employee.employee_id}_${employee.full_name.replace(/\s+/g, '_')}_${runName}.pdf`;
            zip.file(fileName, pdfBlob);
            
            completed++;
            setProgress({ current: completed, total: selectedEmployees.size, status: `Generated ${completed}/${selectedEmployees.size} payslips...` });
          } catch (error) {
            console.error(`Error generating PDF for ${employee.full_name}:`, error);
          }
        }
      }

      setProgress({ current: completed, total: selectedEmployees.size, status: "Creating ZIP file..." });
      const zipBlob = await zip.generateAsync({ type: "blob" });
      
      const downloadLink = document.createElement('a');
      downloadLink.href = URL.createObjectURL(zipBlob);
      downloadLink.download = `Payslips_${runName}_${new Date().toISOString().split('T')[0]}.zip`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      toast({
        title: "Download Complete",
        description: `Successfully downloaded ${completed} payslips.`,
      });
    } catch (error: any) {
      toast({
        title: "Download Failed",
        description: error.message || "Failed to generate payslips. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsDownloading(false);
      setProgress({ current: 0, total: 0, status: "" });
    }
  };

  // Convert blob to base64
  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const base64Data = base64.split(',')[1]; // Remove data:application/pdf;base64, prefix
        resolve(base64Data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // Send payslips via email
  const handleSendEmails = async () => {
    if (selectedEmployees.size === 0) {
      toast({
        title: "No Selection",
        description: "Please select at least one employee.",
        variant: "destructive"
      });
      return;
    }

    setIsSending(true);
    setProgress({ current: 0, total: selectedEmployees.size, status: "Preparing emails..." });

    try {
      const selectedRun = getSelectedRun();
      const employeeList = Array.from(selectedEmployees);
      let completed = 0;
      let failed = 0;
      const errors: string[] = [];

      // Process emails sequentially to avoid overwhelming the server
      for (let i = 0; i < employeeList.length; i++) {
        const employeeId = employeeList[i];
        const employee = employees.find(e => e.id === employeeId);
        const entry = payrollEntries.find(e => e.employee_id === employeeId);

        if (!employee) {
          failed++;
          errors.push(`Employee not found: ${employeeId}`);
          setProgress({ 
            current: i + 1, 
            total: employeeList.length, 
            status: `Processing ${i + 1}/${employeeList.length}...` 
          });
          continue;
        }

        if (!employee.email) {
          failed++;
          errors.push(`${employee.full_name} has no email address`);
          setProgress({ 
            current: i + 1, 
            total: employeeList.length, 
            status: `Processing ${i + 1}/${employeeList.length}...` 
          });
          continue;
        }

        if (!entry) {
          failed++;
          errors.push(`No payroll entry found for ${employee.full_name}`);
          setProgress({ 
            current: i + 1, 
            total: employeeList.length, 
            status: `Processing ${i + 1}/${employeeList.length}...` 
          });
          continue;
        }

        try {
          setProgress({ 
            current: i, 
            total: employeeList.length, 
            status: `Generating PDF for ${employee.full_name}...` 
          });

          // Generate PDF
          const pdfBlob = await generatePayslipPDF(employee, entry);
          
          // Convert to base64
          const pdfBase64 = await blobToBase64(pdfBlob);

          setProgress({ 
            current: i, 
            total: employeeList.length, 
            status: `Sending email to ${employee.full_name}...` 
          });

          // Call edge function to send email
          const { error } = await supabase.functions.invoke('send-payslip-email', {
            body: {
              employeeEmail: employee.email,
              employeeName: employee.full_name,
              employeeId: employee.employee_id,
              payrollRunName: selectedRun?.run_name || 'Payroll',
              payPeriod: `${selectedRun?.pay_period_start || ''} to ${selectedRun?.pay_period_end || ''}`,
              payslipPdf: pdfBase64,
              companyName: currentCompany?.name || 'Company'
            }
          });

          if (error) {
            console.error(`Error sending email to ${employee.email}:`, error);
            failed++;
            errors.push(`Failed to send to ${employee.full_name}: ${error.message}`);
          } else {
            completed++;
          }

          setProgress({ 
            current: i + 1, 
            total: employeeList.length, 
            status: `Sent ${completed}/${employeeList.length} emails...` 
          });

          // Small delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error: any) {
          console.error(`Error processing email for ${employee.full_name}:`, error);
          failed++;
          errors.push(`Error processing ${employee.full_name}: ${error.message}`);
          setProgress({ 
            current: i + 1, 
            total: employeeList.length, 
            status: `Processing ${i + 1}/${employeeList.length}...` 
          });
        }
      }

      setIsSending(false);
      setProgress({ current: 0, total: 0, status: "" });

      if (failed === 0) {
        toast({
          title: "Emails Sent Successfully",
          description: `Successfully sent payslips to ${completed} employees.`,
        });
      } else {
        toast({
          title: "Partial Success",
          description: `Sent to ${completed} employees, ${failed} failed. Check console for details.`,
          variant: "destructive"
        });
        console.error("Email sending errors:", errors);
      }
    } catch (error: any) {
      setIsSending(false);
      setProgress({ current: 0, total: 0, status: "" });
      toast({
        title: "Error",
        description: error.message || "Failed to send emails. Please try again.",
        variant: "destructive"
      });
    }
  };

  const selectedRun = getSelectedRun();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Bulk Payslip Management</CardTitle>
          <CardDescription>
            Download or email payslips to multiple employees at once
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Payroll Run Selection */}
          <div className="space-y-2">
            <Label>Select Payroll Run</Label>
            <Select value={selectedRunId} onValueChange={setSelectedRunId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a payroll run" />
              </SelectTrigger>
              <SelectContent>
                {payrollRuns.map((run) => (
                  <SelectItem key={run.id} value={run.id}>
                    {run.run_name} - {run.pay_period_start} to {run.pay_period_end} ({run.status})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedRun && (
              <p className="text-sm text-muted-foreground">
                Pay Date: {selectedRun.pay_date} • {payrollEntries.length} employees
              </p>
            )}
          </div>

          {/* Employee Selection */}
          {selectedRunId && !isLoading && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Select Employees ({selectedEmployees.size} of {payrollEntries.length} selected)</Label>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={selectAll}>
                    Select All
                  </Button>
                  <Button variant="outline" size="sm" onClick={deselectAll}>
                    Deselect All
                  </Button>
                </div>
              </div>

              <div className="border rounded-lg max-h-96 overflow-y-auto">
                <div className="divide-y">
                  {payrollEntries.map((entry) => {
                    const employee = employees.find(e => e.id === entry.employee_id);
                    if (!employee) return null;

                    const isSelected = selectedEmployees.has(employee.id);
                    const hasEmail = !!employee.email;

                    return (
                      <div
                        key={entry.id}
                        className="flex items-center space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-800"
                      >
                        <Checkbox
                          id={entry.id}
                          checked={isSelected}
                          onCheckedChange={() => toggleEmployeeSelection(employee.id)}
                        />
                        <Label
                          htmlFor={entry.id}
                          className="flex-1 cursor-pointer"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{employee.full_name}</p>
                              <p className="text-sm text-muted-foreground">
                                {employee.employee_id} • {employee.department || 'N/A'}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">RM {entry.net_pay.toFixed(2)}</p>
                              {hasEmail ? (
                                <p className="text-xs text-green-600">✓ Has email</p>
                              ) : (
                                <p className="text-xs text-orange-600">⚠ No email</p>
                              )}
                            </div>
                          </div>
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Progress Indicator */}
          {(isDownloading || isSending) && progress.total > 0 && (
            <div className="border rounded-lg p-4 bg-gray-50 dark:bg-gray-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">{progress.status}</span>
                <span className="text-sm text-muted-foreground">
                  {progress.current} / {progress.total}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          {selectedRunId && selectedEmployees.size > 0 && (
            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleBulkDownload}
                disabled={isDownloading || isSending}
                className="flex items-center gap-2"
              >
                {isDownloading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                {isDownloading ? "Generating..." : `Download ${selectedEmployees.size} Payslips`}
              </Button>

              <Button
                onClick={handleSendEmails}
                disabled={isDownloading || isSending}
                variant="default"
                className="flex items-center gap-2"
              >
                {isSending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Mail className="w-4 h-4" />
                )}
                {isSending ? "Sending..." : `Email ${selectedEmployees.size} Payslips`}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

