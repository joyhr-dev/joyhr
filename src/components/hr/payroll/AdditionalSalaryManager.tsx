import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface AdditionalSalaryEntry {
  id: string;
  type: 'arrears' | 'gratuity' | 'compensation' | 'director_fees' | 'others';
  amount: number;
  description?: string;
}

interface AdditionalSalaryManagerProps {
  employeeId: string;
  employeeName: string;
  onChange: (total: number, entries: AdditionalSalaryEntry[]) => void;
  initialEntries?: AdditionalSalaryEntry[];
}

const SALARY_TYPES = [
  { value: 'arrears', label: 'Arrears' },
  { value: 'gratuity', label: 'Gratuity' },
  { value: 'compensation', label: 'Compensation' },
  { value: 'director_fees', label: "Director's Fees" },
  { value: 'others', label: 'Others' },
];

export const AdditionalSalaryManager = ({
  employeeId,
  employeeName,
  onChange,
  initialEntries = []
}: AdditionalSalaryManagerProps) => {
  const [entries, setEntries] = useState<AdditionalSalaryEntry[]>(
    initialEntries.length > 0 ? initialEntries : [{ id: '1', type: 'arrears', amount: 0 }]
  );

  const updateEntry = (id: string, field: keyof AdditionalSalaryEntry, value: any) => {
    const updatedEntries = entries.map(entry => 
      entry.id === id ? { ...entry, [field]: value } : entry
    );
    setEntries(updatedEntries);
    const total = updatedEntries.reduce((sum, e) => sum + e.amount, 0);
    onChange(total, updatedEntries);
  };

  const addEntry = () => {
    const newEntry: AdditionalSalaryEntry = {
      id: Date.now().toString(),
      type: 'arrears',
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

  return (
    <div className="space-y-3">
      {/* Summary */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pb-2 border-b">
        <span>{entries.length} entr{entries.length !== 1 ? 'ies' : 'y'}</span>
        <span className="font-semibold text-foreground">Total: RM {totalAmount.toFixed(2)}</span>
      </div>

      {/* Entries */}
      <div className="space-y-2">
        {entries.map((entry, index) => (
          <div key={entry.id} className="flex items-center gap-2 p-2 border rounded-lg bg-blue-50/50 dark:bg-blue-950/20">
            <Badge variant="outline" className="text-xs px-1.5">{index + 1}</Badge>

            {/* Type Select */}
            <Select
              value={entry.type}
              onValueChange={(value) => updateEntry(entry.id, 'type', value)}
            >
              <SelectTrigger className="h-8 w-40 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SALARY_TYPES.map(type => (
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
        Add Additional Salary Entry
      </Button>
    </div>
  );
};






