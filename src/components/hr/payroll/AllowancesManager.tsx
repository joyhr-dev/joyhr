import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AllowanceType } from "@/types/payroll";

export interface AllowanceEntry {
  id: string;
  allowanceTypeId: string;
  allowanceTypeName: string;
  amount: number;
}

interface AllowancesManagerProps {
  employeeId: string;
  employeeName: string;
  allowanceTypes: AllowanceType[];
  onChange: (total: number, entries: AllowanceEntry[]) => void;
  initialEntries?: AllowanceEntry[];
}

export const AllowancesManager = ({
  employeeId,
  employeeName,
  allowanceTypes,
  onChange,
  initialEntries = []
}: AllowancesManagerProps) => {
  const [entries, setEntries] = useState<AllowanceEntry[]>(
    initialEntries && initialEntries.length > 0 ? initialEntries : 
    allowanceTypes && allowanceTypes.length > 0 ? [{
      id: '1',
      allowanceTypeId: allowanceTypes[0].id,
      allowanceTypeName: allowanceTypes[0].name,
      amount: 0
    }] : []
  );

  const updateEntry = (id: string, field: keyof AllowanceEntry, value: any) => {
    const updatedEntries = entries.map(entry => {
      if (entry.id === id) {
        if (field === 'allowanceTypeId') {
          const selectedType = allowanceTypes?.find(t => t.id === value);
          return {
            ...entry,
            allowanceTypeId: value,
            allowanceTypeName: selectedType?.name || ''
          };
        }
        return { ...entry, [field]: value };
      }
      return entry;
    });
    setEntries(updatedEntries);
    const total = updatedEntries.reduce((sum, e) => sum + e.amount, 0);
    onChange(total, updatedEntries);
  };

  const addEntry = () => {
    if (allowanceTypes.length === 0) return;
    const newEntry: AllowanceEntry = {
      id: Date.now().toString(),
      allowanceTypeId: allowanceTypes[0].id,
      allowanceTypeName: allowanceTypes[0].name,
      amount: 0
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

  if (!allowanceTypes || allowanceTypes.length === 0) {
    return (
      <div className="text-sm text-muted-foreground italic p-4 text-center border rounded-lg">
        No allowance types defined. Please add allowance types in settings.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Summary */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pb-2 border-b">
        <span>{entries.length} allowance{entries.length !== 1 ? 's' : ''}</span>
        <span className="font-semibold text-foreground">Total: RM {totalAmount.toFixed(2)}</span>
      </div>

      {/* Entries */}
      <div className="space-y-2">
        {entries.map((entry, index) => (
          <div key={entry.id} className="flex items-center gap-2 p-2 border rounded-lg bg-green-50/50 dark:bg-green-950/20">
            <Badge variant="outline" className="text-xs px-1.5">{index + 1}</Badge>

            {/* Type Select */}
            <Select
              value={entry.allowanceTypeId}
              onValueChange={(value) => updateEntry(entry.id, 'allowanceTypeId', value)}
            >
              <SelectTrigger className="h-8 w-44 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {allowanceTypes.map(type => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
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

            {/* Remove */}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeEntry(entry.id)}
              disabled={entries.length === 1}
              className="h-8 w-8 p-0"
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
        Add Allowance
      </Button>
    </div>
  );
};

