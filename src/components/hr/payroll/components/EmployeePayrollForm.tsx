
import { Employee, AllowanceType } from '@/types/payroll';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface EmployeePayrollFormProps {
  employee: Employee;
  commission: number;
  bonus: number;
  overtimeAmount: number;
  allowances: { [key: string]: number };
  deductions: { [key: string]: number };
  allowanceTypes: AllowanceType[];
  onFieldChange: (field: string, value: number) => void;
  onAllowanceChange: (type: string, value: number) => void;
  onDeductionChange: (type: string, value: number) => void;
  onEmployeeFieldChange: (field: string, value: string) => void;
}

const formatInputValue = (value: number) => {
  return value === 0 ? '' : value.toString();
};

const parseInputValue = (value: string) => {
  const parsed = parseFloat(value);
  return isNaN(parsed) ? 0 : parsed;
};

export const EmployeePayrollForm = ({
  employee,
  commission,
  bonus,
  overtimeAmount,
  allowances,
  deductions,
  allowanceTypes,
  onFieldChange,
  onAllowanceChange,
  onDeductionChange,
  onEmployeeFieldChange
}: EmployeePayrollFormProps) => {
  
  const age = employee.date_of_birth ? 
    new Date().getFullYear() - new Date(employee.date_of_birth).getFullYear() : 0;
  return (
    <Card className="p-4">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-medium text-lg">
            {employee.full_name} - {employee.department}
          </h3>
          <div className="flex gap-2 mt-1">
            <Badge variant="outline">ID: {employee.employee_id || 'Auto'}</Badge>
            {age > 0 && <Badge variant="outline">Age: {age}</Badge>}
            <Badge variant="secondary">{employee.nationality || 'Malaysian'}</Badge>
          </div>
        </div>
      </div>
      
      {/* Employee Settings for MTD Calculation */}
      <div className="mb-6 p-4 border rounded-lg bg-blue-50">
        <h4 className="font-medium mb-3 text-blue-900">Employee Tax Settings</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label>Tax Category (for MTD)</Label>
            <Select 
              value={employee.tax_category || 'KA1'} 
              onValueChange={(value) => onEmployeeFieldChange('tax_category', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select tax category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="KA1">KA1 - Single/Widow/Divorcee</SelectItem>
                <SelectItem value="KA2">KA2 - Married (spouse not working)</SelectItem>
                <SelectItem value="KA3">KA3 - Married (spouse working)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Children Count</Label>
            <Input 
              type="number" 
              min="0"
              value={employee.children_count || 0}
              onChange={(e) => onEmployeeFieldChange('children_count', e.target.value)}
            />
          </div>
          <div>
            <Label>Resident Status</Label>
            <Select 
              value={employee.resident_status || 'resident'} 
              onValueChange={(value) => onEmployeeFieldChange('resident_status', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="resident">Resident</SelectItem>
                <SelectItem value="non_resident">Non-Resident</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Basic Fields */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <Label>Basic Salary</Label>
          <Input 
            type="number" 
            value={employee.basic_salary || 0}
            disabled
            className="bg-gray-100"
          />
        </div>
        <div>
          <Label>Commission</Label>
          <Input 
            type="number" 
            value={formatInputValue(commission)}
            onChange={(e) => onFieldChange('commission', parseInputValue(e.target.value))}
            placeholder="0.00"
          />
        </div>
        <div>
          <Label>Bonus</Label>
          <Input 
            type="number" 
            value={formatInputValue(bonus)}
            onChange={(e) => onFieldChange('bonus', parseInputValue(e.target.value))}
            placeholder="0.00"
          />
        </div>
        <div>
          <Label>Overtime Amount</Label>
          <Input 
            type="number" 
            value={formatInputValue(overtimeAmount)}
            onChange={(e) => onFieldChange('overtime_amount', parseInputValue(e.target.value))}
            placeholder="0.00"
          />
        </div>
      </div>

      {/* Allowances */}
      <div className="mb-4">
        <h4 className="font-medium mb-2">Allowances</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allowanceTypes.map((allowanceType) => (
            <div key={allowanceType.id}>
              <Label>{allowanceType.name}</Label>
              <Input 
                type="number" 
                value={formatInputValue(allowances[allowanceType.name] || 0)}
                onChange={(e) => onAllowanceChange(allowanceType.name, parseInputValue(e.target.value))}
                placeholder="0.00"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Deductions */}
      <div>
        <h4 className="font-medium mb-2">Other Deductions</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Loan Deduction</Label>
            <Input 
              type="number" 
              value={formatInputValue(deductions['loan'] || 0)}
              onChange={(e) => onDeductionChange('loan', parseInputValue(e.target.value))}
              placeholder="0.00"
            />
          </div>
          <div>
            <Label>Other Deduction</Label>
            <Input 
              type="number" 
              value={formatInputValue(deductions['other'] || 0)}
              onChange={(e) => onDeductionChange('other', parseInputValue(e.target.value))}
              placeholder="0.00"
            />
          </div>
        </div>
      </div>
    </Card>
  );
};
