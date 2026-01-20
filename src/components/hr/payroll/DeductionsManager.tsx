import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export interface DeductionEntry {
  id: string;
  type: 'loan' | 'cp38' | 'advance' | 'others';
  amount: number;
  deductFrom: 'gross' | 'net';
  description?: string;
}

interface DeductionsManagerProps {
  employeeId: string;
  employeeName: string;
  onChange: (total: number, entries: DeductionEntry[]) => void;
  initialEntries?: DeductionEntry[];
}

const DEDUCTION_TYPES = [
  { value: 'loan', label: 'Loan Repayment' },
  { value: 'cp38', label: 'CP38 (Tax Directive)' },
  { value: 'advance', label: 'Salary Advance' },
  { value: 'others', label: 'Others' },
];

export const DeductionsManager = ({
  employeeId,
  employeeName,
  onChange,
  initialEntries = []
}: DeductionsManagerProps) => {
  const [entries, setEntries] = useState<DeductionEntry[]>(
    initialEntries.length > 0 ? initialEntries : [{ id: '1', type: 'loan', amount: 0, deductFrom: 'net' }]
  );

  const updateEntry = (id: string, field: keyof DeductionEntry, value: any) => {
    const updatedEntries = entries.map(entry => 
      entry.id === id ? { ...entry, [field]: value } : entry
    );
    setEntries(updatedEntries);
    const total = updatedEntries.reduce((sum, e) => sum + e.amount, 0);
    onChange(total, updatedEntries);
  };

  const addEntry = () => {
    const newEntry: DeductionEntry = {
      id: Date.now().toString(),
      type: 'loan',
      amount: 0,
      deductFrom: 'net'
    };
    const updatedEntries = [...entries, newEntry];
    setEntries(updatedEntries);
  };

  const removeEntry = (id: string) => {
    if (entries.length === 1) return;
    const updatedEntries = entries.filter(e => e.id !== id);
    setEntries(updatedEntries);
    const total = updatedEntries.reduce((sum, e) => sum + e.amount, 0);
    onChange(total, updatedEntries);
  };

  const totalAmount = entries.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-3">
      {/* Summary */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pb-2 border-b">
        <span>{entries.length} deduction{entries.length !== 1 ? 's' : ''}</span>
        <span className="font-semibold text-foreground">Total: RM {totalAmount.toFixed(2)}</span>
      </div>

      {/* Info Box */}
      <div className="text-xs bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded p-2 flex items-start gap-2">
        <Info className="w-3 h-3 text-amber-600 mt-0.5 flex-shrink-0" />
        <div>
          <span className="font-medium">Deduction Type:</span> 
          <span className="ml-1">Gross = Before tax/EPF/SOCSO, Net = After statutory deductions</span>
        </div>
      </div>

      {/* Entries */}
      <div className="space-y-2">
        {entries.map((entry, index) => (
          <div key={entry.id} className="flex items-start gap-2 p-2 border rounded-lg bg-red-50/50 dark:bg-red-950/20">
            <Badge variant="outline" className="text-xs px-1.5 mt-1">{index + 1}</Badge>

            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                {/* Type Select */}
                <Select
                  value={entry.type}
                  onValueChange={(value) => updateEntry(entry.id, 'type', value)}
                >
                  <SelectTrigger className="h-8 w-40 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEDUCTION_TYPES.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Amount */}
                <div className="flex items-center gap-1 flex-1">
                  <span className="text-xs text-muted-foreground">RM</span>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={entry.amount || ''}
                    onChange={(e) => updateEntry(entry.id, 'amount', parseFloat(e.target.value) || 0)}
                    className="h-8 text-sm"
                  />
                </div>
              </div>

              {/* Deduct From Radio */}
              <RadioGroup
                value={entry.deductFrom}
                onValueChange={(value) => updateEntry(entry.id, 'deductFrom', value)}
                className="flex items-center gap-4"
              >
                <div className="flex items-center space-x-1">
                  <RadioGroupItem value="gross" id={`${entry.id}-gross`} className="h-3 w-3" />
                  <Label htmlFor={`${entry.id}-gross`} className="text-xs cursor-pointer">
                    From Gross
                  </Label>
                </div>
                <div className="flex items-center space-x-1">
                  <RadioGroupItem value="net" id={`${entry.id}-net`} className="h-3 w-3" />
                  <Label htmlFor={`${entry.id}-net`} className="text-xs cursor-pointer">
                    From Net
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Remove */}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeEntry(entry.id)}
              disabled={entries.length === 1}
              className="h-8 w-8 p-0 mt-1"
            >
              <Trash2 className="w-3 h-3 text-destructive" />
            </Button>
          </div>
        ))}
      </div>

      {/* Add Entry Button */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={addEntry}
        className="w-full h-8 text-xs"
      >
        <Plus className="w-3 h-3 mr-1" />
        Add Deduction
      </Button>
    </div>
  );
};

