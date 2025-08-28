import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { DollarSign, Gift, CreditCard, Save } from 'lucide-react';
import { BenefitsInKind } from '@/types/payroll';

interface BenefitsInKindFormProps {
  employeeId: string;
  month: number;
  year: number;
  bikData?: BenefitsInKind;
  onDataChange: (data: BenefitsInKind) => void;
}

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' }
];

export const BenefitsInKindForm: React.FC<BenefitsInKindFormProps> = ({
  employeeId,
  month,
  year,
  bikData,
  onDataChange
}) => {
  const [formData, setFormData] = useState<Partial<BenefitsInKind>>({
    employee_id: employeeId,
    month: month,
    year: year,
    bik_amount: bikData?.bik_amount || 0,
    vola_amount: bikData?.vola_amount || 0,
    notes: bikData?.notes || ''
  });

  const handleInputChange = (field: keyof BenefitsInKind, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    const totalAmount = (formData.bik_amount || 0) + (formData.vola_amount || 0);
    
    const bikEntry: BenefitsInKind = {
      employee_id: employeeId,
      month: month,
      year: year,
      bik_amount: formData.bik_amount || 0,
      vola_amount: formData.vola_amount || 0,
      total_amount: totalAmount,
      notes: formData.notes || '',
      created_at: bikData?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    onDataChange(bikEntry);
  };

  const getMonthLabel = (month: number) => {
    return MONTHS.find(m => m.value === month)?.label || `Month ${month}`;
  };

  const totalAmount = (formData.bik_amount || 0) + (formData.vola_amount || 0);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Gift className="h-4 w-4" />
          Benefits in Kind (BIK) & Voluntary Allowance (VOLA)
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Manage benefits in kind and voluntary allowance for {getMonthLabel(month)} {year}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Month and Year Display */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Month</Label>
            <div className="p-2 bg-muted rounded-md">
              <span className="font-medium">{getMonthLabel(month)}</span>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Year</Label>
            <div className="p-2 bg-muted rounded-md">
              <span className="font-medium">{year}</span>
            </div>
          </div>
        </div>

        {/* BIK and VOLA Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              <Gift className="h-4 w-4 inline mr-2" />
              Benefits in Kind (BIK) Amount (RM)
            </Label>
            <Input
              type="number"
              step="0.01"
              value={formData.bik_amount || ''}
              onChange={(e) => handleInputChange('bik_amount', parseFloat(e.target.value) || 0)}
              placeholder="0.00"
            />
            <p className="text-xs text-muted-foreground">
              Non-cash benefits provided to employee
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">
              <CreditCard className="h-4 w-4 inline mr-2" />
              Voluntary Allowance (VOLA) Amount (RM)
            </Label>
            <Input
              type="number"
              step="0.01"
              value={formData.vola_amount || ''}
              onChange={(e) => handleInputChange('vola_amount', parseFloat(e.target.value) || 0)}
              placeholder="0.00"
            />
            <p className="text-xs text-muted-foreground">
              Voluntary allowances or reimbursements
            </p>
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Notes</Label>
          <Textarea
            value={formData.notes || ''}
            onChange={(e) => handleInputChange('notes', e.target.value)}
            placeholder="Add notes about the benefits or allowances..."
            rows={3}
          />
        </div>

        {/* Total Summary */}
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-green-800">Total Combined Amount:</span>
            <span className="font-bold text-green-800 text-xl">
              RM {totalAmount.toFixed(2)}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-blue-100 text-blue-800">
                BIK: RM {(formData.bik_amount || 0).toFixed(2)}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-purple-100 text-purple-800">
                VOLA: RM {(formData.vola_amount || 0).toFixed(2)}
              </Badge>
            </div>
          </div>
          <p className="text-xs text-green-600 mt-2">
            This total amount will be sent to Python MTD calculator as <code>current_bik</code>
          </p>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave} className="min-w-[120px]">
            <Save className="h-4 w-4 mr-2" />
            Save BIK Data
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
