
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info, Calculator, DollarSign } from "lucide-react";
import { PayrollEntry } from "@/types/payroll";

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

  useEffect(() => {
    console.log('🎯 EnhancedEpfContributionsStep mounted with entries:', entries.length);
  }, [entries]);

  // Filter employees who qualify for enhanced EPF calculation
  const qualifyingEmployees = entries.filter(entry => {
    const grossPayWithoutBonus = entry.basic_salary + entry.commission + entry.overtime_amount + 
      Object.values(entry.allowances).reduce((sum, val) => sum + val, 0);
    const qualifies = entry.bonus > 0 && 
           entry.basic_salary <= 5000 && 
           (grossPayWithoutBonus + entry.bonus) > 5000;
    
    if (qualifies) {
      console.log(`✅ Employee ${entry.employee_name} qualifies for Enhanced EPF:`, {
        basicSalary: entry.basic_salary,
        bonus: entry.bonus,
        grossPayWithoutBonus,
        totalGrossPay: entry.gross_pay
      });
    }
    
    return qualifies;
  });

  console.log(`📊 Qualifying employees for Enhanced EPF: ${qualifyingEmployees.length} out of ${entries.length}`);

  const handleEmployeeToggle = (employeeId: string, checked: boolean) => {
    const newSelected = new Set(selectedEmployees);
    if (checked) {
      newSelected.add(employeeId);
      console.log(`✅ Selected employee ${employeeId} for Enhanced EPF`);
    } else {
      newSelected.delete(employeeId);
      console.log(`❌ Deselected employee ${employeeId} for Enhanced EPF`);
    }
    setSelectedEmployees(newSelected);
  };

  const handleApplySelection = () => {
    console.log(`🚀 Applying Enhanced EPF selection for ${selectedEmployees.size} employees`);
    
    // Update entries with EPF bonus flag
    const updatedEntries = entries.map(entry => ({
      ...entry,
      // Add a flag to track enhanced EPF calculation
      useEnhancedEpfForBonus: selectedEmployees.has(entry.employee_id)
    }));
    
    console.log('📋 Updated entries with Enhanced EPF flags:', updatedEntries);
    onSelectionComplete(updatedEntries);
  };

  if (qualifyingEmployees.length === 0) {
    console.log('⚠️ No employees qualify for Enhanced EPF - showing info message');
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calculator className="w-5 h-5" />
            <span>Enhanced EPF Contributions</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <Info className="w-4 h-4" />
            <AlertDescription>
              No employees qualify for enhanced EPF contributions. All employees will use standard EPF rates.
            </AlertDescription>
          </Alert>
          <div className="mt-4 flex justify-between">
            <Button variant="outline" onClick={onBack}>Back</Button>
            <Button onClick={handleApplySelection}>Continue with Standard EPF</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  console.log('🎨 Rendering Enhanced EPF selection interface');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Calculator className="w-5 h-5" />
          <span>Enhanced EPF Contributions Selection</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert>
          <DollarSign className="w-4 h-4" />
          <AlertDescription>
            <div className="space-y-2">
              <p><strong>Enhanced EPF Contribution Rule:</strong></p>
              <p>When an employee with basic salary ≤ RM5,000 receives a bonus that causes their <strong>total monthly wages</strong> to exceed RM5,000, the employer's EPF contribution is calculated at <strong>13%</strong> (instead of 12%) and rounded up to the next ringgit.</p>
              <p className="text-sm text-blue-600 font-medium">✓ This applies whether the bonus is paid together with regular salary or separately, as long as both are for the same month.</p>
            </div>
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
                  <Badge variant="secondary">Qualifies for Enhanced EPF</Badge>
                </div>
                
                <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Basic Salary:</span>
                    <span className="ml-2 font-medium">RM {entry.basic_salary.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Monthly Bonus:</span>
                    <span className="ml-2 font-medium">RM {entry.bonus.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Wages without Bonus:</span>
                    <span className="ml-2">RM {grossPayWithoutBonus.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Total Monthly Wages:</span>
                    <span className="ml-2 font-medium text-blue-600">RM {entry.gross_pay.toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="mt-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">EPF Calculation Options:</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                    <div className="p-2 bg-gray-50 rounded text-xs">
                      <strong>Standard (12%):</strong> RM{Math.round(Math.min(entry.gross_pay, 5000) * 0.12 * 100) / 100}
                    </div>
                    <div className={`p-2 rounded text-xs ${isSelected ? 'bg-blue-50 border border-blue-200' : 'bg-green-50'}`}>
                      <strong>Enhanced (13%):</strong> RM{Math.ceil(entry.gross_pay * 0.13)} (rounded up)
                      {isSelected && <span className="text-blue-600 ml-1">← Selected</span>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-2">Important Notes:</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Enhanced EPF applies to the total wages for the month, regardless of payment timing</li>
            <li>• This includes regular salary, allowances, commissions, overtime, and bonuses</li>
            <li>• The 13% rate applies to the entire gross pay amount, not just the bonus portion</li>
            <li>• Selection is optional - you can choose standard EPF rates if preferred</li>
          </ul>
        </div>

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={onBack}>Back</Button>
          <Button onClick={handleApplySelection}>
            Apply Enhanced EPF Selection ({selectedEmployees.size} employees)
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
