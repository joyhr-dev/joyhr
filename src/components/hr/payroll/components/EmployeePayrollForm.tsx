
import { Employee, AllowanceType } from '@/types/payroll';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';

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
  onDeductionChange
}: EmployeePayrollFormProps) => {
  return (
    <Card className="p-4">
      <h3 className="font-medium text-lg mb-4">
        {employee.full_name} - {employee.department}
      </h3>
      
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
