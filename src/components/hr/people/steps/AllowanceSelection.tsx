import { useState, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import { AllowanceType } from '@/types/payroll';
import { AllowanceService } from '@/services/allowance-service';
import { useCompanyData } from '@/hooks/useCompanyData';

export interface AllowanceEntry {
  allowance_type_id: string;
  amount: number;
  effective_date: string;
}

interface AllowanceSelectionProps {
  allowances: AllowanceEntry[];
  onAllowancesChange: (allowances: AllowanceEntry[]) => void;
}

export const AllowanceSelection = ({ allowances, onAllowancesChange }: AllowanceSelectionProps) => {
  const { currentCompany } = useCompanyData();
  const [allowanceTypes, setAllowanceTypes] = useState<AllowanceType[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (currentCompany?.id) {
      loadAllowanceTypes();
    }
  }, [currentCompany?.id]);

  const loadAllowanceTypes = async () => {
    if (!currentCompany?.id) return;
    
    setIsLoading(true);
    try {
      const types = await AllowanceService.getAllowanceTypes(currentCompany.id);
      setAllowanceTypes(types);
    } catch (error) {
      console.error('Error loading allowance types:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addAllowance = () => {
    const today = new Date().toISOString().split('T')[0];
    onAllowancesChange([
      ...allowances,
      {
        allowance_type_id: allowanceTypes.length > 0 ? allowanceTypes[0].id : '',
        amount: 0,
        effective_date: today
      }
    ]);
  };

  const removeAllowance = (index: number) => {
    onAllowancesChange(allowances.filter((_, i) => i !== index));
  };

  const updateAllowance = (index: number, field: keyof AllowanceEntry, value: string | number) => {
    const updated = [...allowances];
    updated[index] = { ...updated[index], [field]: value };
    onAllowancesChange(updated);
  };

  const totalAllowances = allowances.reduce((sum, allowance) => sum + (allowance.amount || 0), 0);

  if (isLoading) {
    return <div className="text-sm text-gray-500">Loading allowance types...</div>;
  }

  if (!currentCompany?.id) {
    return (
      <div className="text-sm text-yellow-600 bg-yellow-50 p-3 rounded">
        Company information is required to load allowance types.
      </div>
    );
  }

  if (allowanceTypes.length === 0) {
    return (
      <div className="text-sm text-blue-600 bg-blue-50 p-3 rounded">
        <p className="font-medium mb-1">No allowance types configured</p>
        <p className="text-xs">Please configure allowance types in Payroll Settings → Allowance Types before adding allowances.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Allowances</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addAllowance}
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Allowance
        </Button>
      </div>

      {allowances.length === 0 ? (
        <div className="text-sm text-gray-500 italic p-3 bg-gray-50 rounded">
          No allowances added. Click "Add Allowance" to add one.
        </div>
      ) : (
        <div className="space-y-3">
          {allowances.map((allowance, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 border rounded-lg bg-gray-50">
              <div className="md:col-span-2">
                <Label htmlFor={`allowance-type-${index}`} className="text-xs">Allowance Type *</Label>
                <Select
                  value={allowance.allowance_type_id}
                  onValueChange={(value) => updateAllowance(index, 'allowance_type_id', value)}
                >
                  <SelectTrigger id={`allowance-type-${index}`}>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {allowanceTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor={`allowance-amount-${index}`} className="text-xs">Amount (RM) *</Label>
                <Input
                  id={`allowance-amount-${index}`}
                  type="number"
                  step="0.01"
                  min="0"
                  value={allowance.amount || ''}
                  onChange={(e) => updateAllowance(index, 'amount', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>

              <div className="flex items-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeAllowance(index)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}

          {totalAllowances > 0 && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-blue-900">Total Allowances:</span>
                <span className="text-lg font-bold text-blue-900">RM {totalAllowances.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

