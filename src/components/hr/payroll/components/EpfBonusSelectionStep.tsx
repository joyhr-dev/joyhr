
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info, Calculator } from "lucide-react";
import { PayrollEntry } from "@/types/payroll";

interface EpfBonusSelectionStepProps {
  entries: PayrollEntry[];
  onSelectionComplete: (updatedEntries: PayrollEntry[]) => void;
  onBack: () => void;
}

export const EpfBonusSelectionStep = ({ 
  entries, 
  onSelectionComplete,
  onBack 
}: EpfBonusSelectionStepProps) => {
  const [selectedEmployees, setSelectedEmployees] = useState<Set<string>>(new Set());

  // Filter employees who qualify for enhanced EPF calculation
  const qualifyingEmployees = entries.filter(entry => {
    const grossPayWithoutBonus = entry.basic_salary + entry.commission + entry.overtime_amount + 
      Object.values(entry.allowances).reduce((sum, val) => sum + val, 0);
    return entry.bonus > 0 && 
           entry.basic_salary <= 5000 && 
           (grossPayWithoutBonus + entry.bonus) > 5000;
  });

  const handleEmployeeToggle = (employeeId: string, checked: boolean) => {
    const newSelected = new Set(selectedEmployees);
    if (checked) {
      newSelected.add(employeeId);
    } else {
      newSelected.delete(employeeId);
    }
    setSelectedEmployees(newSelected);
  };

  const handleApplySelection = () => {
    // Update entries with EPF bonus flag
    const updatedEntries = entries.map(entry => ({
      ...entry,
      // Add a flag to track enhanced EPF calculation
      useEnhancedEpfForBonus: selectedEmployees.has(entry.employee_id)
    }));
    
    onSelectionComplete(updatedEntries);
  };

  if (qualifyingEmployees.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calculator className="w-5 h-5" />
            <span>EPF Bonus Calculation</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <Info className="w-4 h-4" />
            <AlertDescription>
              No employees qualify for enhanced EPF calculation. All employees can proceed with standard calculation.
            </AlertDescription>
          </Alert>
          <div className="mt-4 flex justify-between">
            <Button variant="outline" onClick={onBack}>Back</Button>
            <Button onClick={handleApplySelection}>Continue</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Calculator className="w-5 h-5" />
          <span>EPF Bonus Calculation Selection</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert>
          <Info className="w-4 h-4" />
          <AlertDescription>
            <strong>Enhanced EPF Calculation:</strong> For employees with monthly wages ≤ RM5,000 who receive bonuses 
            that cause their total monthly wages to exceed RM5,000, the employer's EPF contribution can be calculated 
            at 13% (instead of standard 12%) and rounded up to the next ringgit.
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          <h3 className="font-semibold">Qualifying Employees ({qualifyingEmployees.length})</h3>
          
          {qualifyingEmployees.map((entry) => {
            const grossPayWithoutBonus = entry.basic_salary + entry.commission + entry.overtime_amount + 
              Object.values(entry.allowances).reduce((sum, val) => sum + val, 0);
            const isSelected = selectedEmployees.has(entry.employee_id);
            
            return (
              <div key={entry.employee_id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id={`employee-${entry.employee_id}`}
                      checked={isSelected}
                      onCheckedChange={(checked) => 
                        handleEmployeeToggle(entry.employee_id, checked as boolean)
                      }
                    />
                    <div>
                      <h4 className="font-medium">{entry.employee_name}</h4>
                      <p className="text-sm text-gray-600">{entry.department}</p>
                    </div>
                  </div>
                  <Badge variant="secondary">Qualifies</Badge>
                </div>
                
                <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Basic Salary:</span>
                    <span className="ml-2 font-medium">RM {entry.basic_salary.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Bonus:</span>
                    <span className="ml-2 font-medium">RM {entry.bonus.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Without Bonus:</span>
                    <span className="ml-2">RM {grossPayWithoutBonus.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Total Gross:</span>
                    <span className="ml-2 font-medium">RM {entry.gross_pay.toLocaleString()}</span>
                  </div>
                </div>
                
                {isSelected && (
                  <div className="mt-3 p-3 bg-blue-50 rounded">
                    <p className="text-sm text-blue-800">
                      <strong>Enhanced EPF:</strong> 13% × RM{entry.gross_pay.toLocaleString()} = 
                      RM{Math.ceil(entry.gross_pay * 0.13)} (rounded up)
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={onBack}>Back</Button>
          <Button onClick={handleApplySelection}>
            Apply Selection ({selectedEmployees.size} employees)
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
