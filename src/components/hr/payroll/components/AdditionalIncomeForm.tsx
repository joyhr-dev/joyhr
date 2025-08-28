import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, DollarSign, Award, Building2, FileText } from 'lucide-react';
import { AdditionalIncomeEntry, AdditionalIncomeType } from '@/types/payroll';

interface AdditionalIncomeFormProps {
  additionalIncome: AdditionalIncomeEntry[];
  onAdditionalIncomeChange: (income: AdditionalIncomeEntry[]) => void;
  allowanceTypes: AdditionalIncomeType[];
}

const DEFAULT_ADDITIONAL_INCOME_TYPES: AdditionalIncomeType[] = [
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

export const AdditionalIncomeForm: React.FC<AdditionalIncomeFormProps> = ({
  additionalIncome,
  onAdditionalIncomeChange,
  allowanceTypes = DEFAULT_ADDITIONAL_INCOME_TYPES
}) => {
  const [newEntry, setNewEntry] = useState<Partial<AdditionalIncomeEntry>>({
    type: '',
    amount: 0,
    notes: '',
    category: 'bonus'
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'bonus': return <Award className="h-4 w-4" />;
      case 'commission': return <DollarSign className="h-4 w-4" />;
      case 'directors_fee': return <Building2 className="h-4 w-4" />;
      case 'others': return <FileText className="h-4 w-4" />;
      default: return <DollarSign className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'bonus': return 'bg-green-100 text-green-800';
      case 'commission': return 'bg-blue-100 text-blue-800';
      case 'directors_fee': return 'bg-purple-100 text-purple-800';
      case 'others': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleAddEntry = () => {
    if (!newEntry.type || !newEntry.amount || newEntry.amount <= 0) {
      return;
    }

    const entry: AdditionalIncomeEntry = {
      type: newEntry.type,
      amount: newEntry.amount,
      notes: newEntry.notes || '',
      category: newEntry.category || 'bonus'
    };

    const updatedIncome = [...additionalIncome, entry];
    onAdditionalIncomeChange(updatedIncome);

    // Reset form
    setNewEntry({
      type: '',
      amount: 0,
      notes: '',
      category: 'bonus'
    });
  };

  const handleRemoveEntry = (index: number) => {
    const updatedIncome = additionalIncome.filter((_, i) => i !== index);
    onAdditionalIncomeChange(updatedIncome);
  };

  const handleUpdateEntry = (index: number, field: keyof AdditionalIncomeEntry, value: any) => {
    const updatedIncome = additionalIncome.map((entry, i) => 
      i === index ? { ...entry, [field]: value } : entry
    );
    onAdditionalIncomeChange(updatedIncome);
  };

  const getTotalAdditionalIncome = () => {
    return additionalIncome.reduce((sum, entry) => sum + entry.amount, 0);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-4 w-4" />
          Additional Income
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Add bonus, commission, director's fees, and other additional income types
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add New Entry Form */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 border rounded-lg bg-muted/30">
          <div className="space-y-2">
            <Label className="text-xs">Type</Label>
            <Select
              value={newEntry.type}
              onValueChange={(value) => setNewEntry({ ...newEntry, type: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {allowanceTypes.map((type) => (
                  <SelectItem key={type.id} value={type.name}>
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(type.category)}
                      {type.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Category</Label>
            <Select
              value={newEntry.category}
              onValueChange={(value: any) => setNewEntry({ ...newEntry, category: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bonus">Bonus</SelectItem>
                <SelectItem value="commission">Commission</SelectItem>
                <SelectItem value="directors_fee">Director's Fee</SelectItem>
                <SelectItem value="others">Others</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Amount (RM)</Label>
            <Input
              type="number"
              step="0.01"
              value={newEntry.amount || ''}
              onChange={(e) => setNewEntry({ ...newEntry, amount: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Notes</Label>
            <Input
              value={newEntry.notes || ''}
              onChange={(e) => setNewEntry({ ...newEntry, notes: e.target.value })}
              placeholder="Optional notes"
            />
          </div>

          <div className="md:col-span-4">
            <Button
              onClick={handleAddEntry}
              disabled={!newEntry.type || !newEntry.amount || newEntry.amount <= 0}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Entry
            </Button>
          </div>
        </div>

        {/* Existing Entries */}
        {additionalIncome.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Current Entries</Label>
              <Badge variant="outline" className="text-sm">
                Total: RM {getTotalAdditionalIncome().toFixed(2)}
              </Badge>
            </div>
            
            <div className="space-y-2">
              {additionalIncome.map((entry, index) => (
                <div key={index} className="flex items-center gap-3 p-3 border rounded-lg bg-background">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {getCategoryIcon(entry.category)}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{entry.type}</span>
                        <Badge className={`text-xs ${getCategoryColor(entry.category)}`}>
                          {entry.category.replace('_', ' ')}
                        </Badge>
                      </div>
                      {entry.notes && (
                        <p className="text-xs text-muted-foreground mt-1">{entry.notes}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-green-600">
                      RM {entry.amount.toFixed(2)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveEntry(index)}
                      className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Summary */}
        {additionalIncome.length > 0 && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="font-medium text-green-800">Total Additional Income:</span>
              <span className="font-bold text-green-800 text-lg">
                RM {getTotalAdditionalIncome().toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-green-600 mt-1">
              This amount will be included in MTD calculation as current_additional_income
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
