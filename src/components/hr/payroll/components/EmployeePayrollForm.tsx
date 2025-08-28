
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { User, DollarSign, Award, Clock, Plus, Minus } from 'lucide-react';
import { Employee, AllowanceType, AdditionalIncomeEntry, AdditionalIncomeType } from '@/types/payroll';
import { AdditionalIncomeForm } from './AdditionalIncomeForm';

interface EmployeePayrollFormProps {
  employee: Employee;
  allowanceTypes: AllowanceType[];
  commission: number; // Keep for backward compatibility
  bonus: number;
  overtimeAmount: number;
  allowances: { [key: string]: number };
  deductions: { [key: string]: number };
  additionalIncome: AdditionalIncomeEntry[];
  onCommissionChange: (value: number) => void;
  onBonusChange: (value: number) => void;
  onOvertimeChange: (value: number) => void;
  onAllowanceChange: (type: string, value: number) => void;
  onDeductionChange: (type: string, value: number) => void;
  onAdditionalIncomeChange: (income: AdditionalIncomeEntry[]) => void;
}

export const EmployeePayrollForm: React.FC<EmployeePayrollFormProps> = ({
  employee,
  allowanceTypes,
  commission,
  bonus,
  overtimeAmount,
  allowances,
  deductions,
  additionalIncome,
  onCommissionChange,
  onBonusChange,
  onOvertimeChange,
  onAllowanceChange,
  onDeductionChange,
  onAdditionalIncomeChange
}) => {
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'RESIDENT': return 'bg-blue-100 text-blue-800';
      case 'NON_RESIDENT': return 'bg-red-100 text-red-800';
      case 'REP': return 'bg-green-100 text-green-800';
      case 'KNOWLEDGE_WORKER': return 'bg-purple-100 text-purple-800';
      case 'C_SUITE': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Convert allowance types to additional income types for the form
  const additionalIncomeTypes: AdditionalIncomeType[] = [
    {
      id: 'bonus',
      name: 'Bonus',
      description: 'Performance bonus or annual bonus',
      is_taxable: true,
      include_in_epf: true,
      include_in_socso: true,
      include_in_eis: true,
      include_in_hrdc: true,
      category: 'bonus'
    },
    {
      id: 'commission',
      name: 'Commission',
      description: 'Sales commission or performance-based commission',
      is_taxable: true,
      include_in_epf: true,
      include_in_socso: true,
      include_in_eis: true,
      include_in_hrdc: true,
      category: 'commission'
    },
    {
      id: 'directors_fee',
      name: 'Director\'s Fee',
      description: 'Board director fees or consultancy fees',
      is_taxable: true,
      include_in_epf: false,
      include_in_socso: false,
      include_in_eis: false,
      include_in_hrdc: false,
      category: 'directors_fee'
    },
    {
      id: 'others',
      name: 'Others',
      description: 'Other additional income types',
      is_taxable: true,
      include_in_epf: true,
      include_in_socso: true,
      include_in_eis: true,
      include_in_hrdc: true,
      category: 'others'
    }
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            {employee.full_name}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{employee.department}</Badge>
            <Badge className={`text-xs ${getCategoryColor(employee.employee_category || 'RESIDENT')}`}>
              {employee.employee_category || 'RESIDENT'}
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Employee Tax Information - Read Only */}
        <div className="bg-muted/50 p-3 rounded-lg">
          <h4 className="font-medium mb-2 flex items-center gap-2">
            <Award className="h-4 w-4" />
            Tax Settings (From Employee Record)
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div>
              <span className="text-muted-foreground">Tax Category:</span>
              <div className="font-medium">{employee.tax_category || 'KA1'}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Employee Category:</span>
              <div className="font-medium">{employee.employee_category || 'RESIDENT'}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Children Count:</span>
              <div className="font-medium">{employee.children_count || 0}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Resident Status:</span>
              <div className="font-medium">{employee.resident_status || 'resident'}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Married:</span>
              <div className="font-medium">{employee.is_married ? 'Yes' : 'No'}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Spouse Working:</span>
              <div className="font-medium">{employee.spouse_is_working ? 'Yes' : 'No'}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Disabled:</span>
              <div className="font-medium">{employee.is_disabled ? 'Yes' : 'No'}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Spouse Disabled:</span>
              <div className="font-medium">{employee.spouse_is_disabled ? 'Yes' : 'No'}</div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Basic Payroll Input Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <DollarSign className="h-3 w-3" />
              Basic Salary
            </Label>
            <Input
              type="number"
              value={employee.basic_salary || 0}
              disabled
              className="bg-muted"
            />
            <span className="text-xs text-muted-foreground">From employee record</span>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Clock className="h-3 w-3" />
              Overtime Amount
            </Label>
            <Input
              type="number"
              step="0.01"
              value={overtimeAmount}
              onChange={(e) => onOvertimeChange(parseFloat(e.target.value) || 0)}
              placeholder="0.00"
            />
          </div>
        </div>

        {/* Additional Income Form */}
        <AdditionalIncomeForm
          additionalIncome={additionalIncome}
          onAdditionalIncomeChange={onAdditionalIncomeChange}
          allowanceTypes={additionalIncomeTypes}
        />

        {/* Legacy Fields for Backward Compatibility */}
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h4 className="font-medium text-yellow-800 mb-2">Legacy Fields (For Backward Compatibility)</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm">
                <Plus className="h-3 w-3" />
                Commission (Legacy)
              </Label>
              <Input
                type="number"
                step="0.01"
                value={commission}
                onChange={(e) => onCommissionChange(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
              <span className="text-xs text-yellow-600">Use Additional Income form above for new entries</span>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm">
                <Award className="h-3 w-3" />
                Bonus (Legacy)
              </Label>
              <Input
                type="number"
                step="0.01"
                value={bonus}
                onChange={(e) => onBonusChange(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
              <span className="text-xs text-yellow-600">Use Additional Income form above for new entries</span>
            </div>
          </div>
        </div>

        {/* Allowances */}
        {allowanceTypes.length > 0 && (
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Plus className="h-3 w-3" />
              Allowances
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {allowanceTypes.map((type) => (
                <div key={type.id} className="space-y-1">
                  <Label className="text-xs">{type.name}</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={allowances[type.name] || 0}
                    onChange={(e) => onAllowanceChange(type.name, parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                  />
                  <div className="flex gap-1 text-xs text-muted-foreground">
                    {type.is_taxable && <Badge variant="outline" className="text-xs">Taxable</Badge>}
                    {type.include_in_epf && <Badge variant="outline" className="text-xs">EPF</Badge>}
                    {type.include_in_socso && <Badge variant="outline" className="text-xs">SOCSO</Badge>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Simple Deductions Input */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2">
            <Minus className="h-3 w-3" />
            Other Deductions
          </Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Loan Deduction</Label>
              <Input
                type="number"
                step="0.01"
                value={deductions['loan'] || 0}
                onChange={(e) => onDeductionChange('loan', parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Advance Deduction</Label>
              <Input
                type="number"
                step="0.01"
                value={deductions['advance'] || 0}
                onChange={(e) => onDeductionChange('advance', parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Other Deduction</Label>
              <Input
                type="number"
                step="0.01"
                value={deductions['other'] || 0}
                onChange={(e) => onDeductionChange('other', parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
