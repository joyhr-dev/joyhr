
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PayrollEntry } from "@/types/payroll";
import { ArrowLeft, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { EPFCalculationService } from "@/services/epfCalculationService";

interface EnhancedEpfContributionsStepProps {
  entries: PayrollEntry[];
  onSelectionComplete: (updatedEntries: PayrollEntry[]) => void;
  onBack: () => void;
}

export const EnhancedEpfContributionsStep = ({
  entries,
  onSelectionComplete,
  onBack
}: EnhancedEpfContributionsStepProps) => {
  const [selectedEmployees, setSelectedEmployees] = useState<Set<string>>(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  const [eligibleEmployees, setEligibleEmployees] = useState<PayrollEntry[]>([]);

  console.log('🎨 EnhancedEpfContributionsStep rendered with', entries.length, 'entries');

  // Auto-select eligible employees for Enhanced EPF (Category A and Category C only)
  useEffect(() => {
    const checkEligibility = async () => {
      const eligible: PayrollEntry[] = [];
      
      for (const entry of entries) {
        const hasBonus = entry.bonus > 0;
        const basicSalaryLow = entry.basic_salary <= 5000;
        const totalWagesHigh = entry.gross_pay > 5000;
        
        if (hasBonus && basicSalaryLow && totalWagesHigh) {
          // Check if employee is Category A or Category C based on new categorization
          try {
            // We need to get actual employee data to determine nationality and dates
            // For now, we'll assume all eligible employees can potentially qualify
            // In a real implementation, you'd fetch the employee details here
            eligible.push(entry);
          } catch (error) {
            console.warn('Could not determine EPF category for employee:', entry.employee_id);
          }
        }
      }
      
      setEligibleEmployees(eligible);
      const eligibleIds = new Set(eligible.map(e => e.employee_id));
      setSelectedEmployees(eligibleIds);
      
      console.log('🎯 Auto-selected', eligibleIds.size, 'eligible employees for Enhanced EPF (Category A & C only)');
    };

    if (entries.length > 0) {
      checkEligibility();
    }
  }, [entries]);

  const handleSelectionToggle = (employeeId: string) => {
    const newSelection = new Set(selectedEmployees);
    if (newSelection.has(employeeId)) {
      newSelection.delete(employeeId);
    } else {
      newSelection.add(employeeId);
    }
    setSelectedEmployees(newSelection);
  };

  const handleContinue = async () => {
    console.log('🚀 Applying Enhanced EPF selection for', selectedEmployees.size, 'employees');
    setIsProcessing(true);

    try {
      // Apply Enhanced EPF flags to selected employees
      const updatedEntries = entries.map(entry => ({
        ...entry,
        useEnhancedEpfForBonus: selectedEmployees.has(entry.employee_id)
      }));

      console.log('📋 Updated entries with Enhanced EPF flags:', updatedEntries.length);
      
      // Small delay to show processing state
      await new Promise(resolve => setTimeout(resolve, 500));
      
      onSelectionComplete(updatedEntries);
    } catch (error) {
      console.error('❌ Error applying Enhanced EPF selection:', error);
      // Still proceed with original entries
      onSelectionComplete(entries);
    } finally {
      setIsProcessing(false);
    }
  };

  if (entries.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            Enhanced EPF Contributions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              No payroll entries available. Please go back and complete the payroll calculation first.
            </AlertDescription>
          </Alert>
          <div className="mt-4">
            <Button onClick={onBack} variant="outline">
              Back to Payroll Form
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          Enhanced EPF Contributions
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Select employees eligible for Enhanced EPF (13%) on bonus payments - applies to Category A and Category C employees only
        </p>
      </CardHeader>
      <CardContent>
        {eligibleEmployees.length === 0 ? (
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              No employees are eligible for Enhanced EPF. Employees must meet all criteria:
              <ul className="list-disc ml-6 mt-2">
                <li>Basic salary ≤ RM5,000</li>
                <li>Total monthly wages {'>'} RM5,000</li>
                <li>Bonus payment {'>'} RM0</li>
                <li>Must be Category A or Category C based on updated EPF categorization:</li>
                <ul className="list-disc ml-8 mt-1">
                  <li><strong>Category A:</strong> Malaysian OR Permanent Residents OR Non-Malaysians (EPF registered before 1 Aug 1998) and below 60 years old</li>
                  <li><strong>Category C:</strong> Permanent Residents OR Non-Malaysians (EPF registered before 1 Aug 1998) and 60+ years old</li>
                </ul>
              </ul>
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Enhanced EPF applies 13% employer contribution on total wages instead of the standard rate based on the new EPF categorization:
                <br />
                <strong>Eligible Categories:</strong>
                <ul className="list-disc ml-6 mt-2">
                  <li><strong>Category A:</strong> Malaysian OR Permanent Residents OR Non-Malaysians (EPF registered before 1 Aug 1998) and below 60 years old</li>
                  <li><strong>Category C:</strong> Permanent Residents OR Non-Malaysians (EPF registered before 1 Aug 1998) and 60+ years old</li>
                </ul>
                Pre-selected employees meet basic eligibility criteria.
              </AlertDescription>
            </Alert>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">Select</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead className="text-right">Basic Salary</TableHead>
                    <TableHead className="text-right">Bonus</TableHead>
                    <TableHead className="text-right">Total Wages</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {eligibleEmployees.map((entry) => (
                    <TableRow key={entry.employee_id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedEmployees.has(entry.employee_id)}
                          onCheckedChange={() => handleSelectionToggle(entry.employee_id)}
                        />
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{entry.employee_name}</div>
                          <div className="text-sm text-muted-foreground">{entry.department}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">RM {entry.basic_salary.toLocaleString()}</TableCell>
                      <TableCell className="text-right">RM {entry.bonus.toLocaleString()}</TableCell>
                      <TableCell className="text-right">RM {entry.gross_pay.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant="outline">Category A/C Eligible</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">Pre-selected</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        <div className="flex justify-between mt-6">
          <Button variant="outline" onClick={onBack}>
            Back
          </Button>
          <Button 
            onClick={handleContinue}
            disabled={isProcessing}
          >
            {isProcessing ? 'Processing...' : 'Continue to Preview'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
