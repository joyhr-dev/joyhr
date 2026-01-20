import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Calculator } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface OvertimeEntry {
  id: string;
  hours: number;
  factor: number;
  amount: number;
}

interface OvertimeCalculatorProps {
  employeeId: string;
  employeeName: string;
  basicSalary: number;
  onChange: (total: number, entries: OvertimeEntry[]) => void;
  initialEntries?: OvertimeEntry[];
}

export const OvertimeCalculator = ({
  employeeId,
  employeeName,
  basicSalary,
  onChange,
  initialEntries = []
}: OvertimeCalculatorProps) => {
  const [entries, setEntries] = useState<OvertimeEntry[]>(
    initialEntries.length > 0 ? initialEntries : [{ id: '1', hours: 0, factor: 1.5, amount: 0 }]
  );

  // Safety check for basicSalary
  const safeSalary = basicSalary || 0;
  const hourlyRate = safeSalary / 26 / 7.5; // (Basic Salary ÷ 26 days) ÷ 7.5 hours
  const dailyRate = safeSalary / 26;

  const calculateAmount = (hours: number, factor: number): number => {
    // Formula: (Basic Salary ÷ 26 ÷ 7.5) × Hours × Factor
    return (hourlyRate * hours * factor);
  };

  const updateEntry = (id: string, field: 'hours' | 'factor', value: number) => {
    const updatedEntries = entries.map(entry => {
      if (entry.id === id) {
        const newHours = field === 'hours' ? value : entry.hours;
        const newFactor = field === 'factor' ? value : entry.factor;
        const newAmount = calculateAmount(newHours, newFactor);
        return { ...entry, [field]: value, amount: newAmount };
      }
      return entry;
    });
    
    setEntries(updatedEntries);
    const total = updatedEntries.reduce((sum, e) => sum + e.amount, 0);
    onChange(total, updatedEntries);
  };

  const addEntry = () => {
    const newEntry: OvertimeEntry = {
      id: Date.now().toString(),
      hours: 0,
      factor: 1.5,
      amount: 0
    };
    const updatedEntries = [...entries, newEntry];
    setEntries(updatedEntries);
    const total = updatedEntries.reduce((sum, e) => sum + e.amount, 0);
    onChange(total, updatedEntries);
  };

  const removeEntry = (id: string) => {
    if (entries.length === 1) return; // Keep at least one entry
    const updatedEntries = entries.filter(e => e.id !== id);
    setEntries(updatedEntries);
    const total = updatedEntries.reduce((sum, e) => sum + e.amount, 0);
    onChange(total, updatedEntries);
  };

  const totalAmount = entries.reduce((sum, e) => sum + e.amount, 0);
  const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);

  return (
    <div className="space-y-3">
      {/* Summary header */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <span>Hourly Rate: RM {hourlyRate.toFixed(2)}/hr</span>
          <span>•</span>
          <span>Daily Rate: RM {dailyRate.toFixed(2)}/day</span>
        </div>
        <div className="flex items-center gap-2">
          <span>{totalHours} hours</span>
          <span>•</span>
          <span className="font-semibold text-foreground">RM {totalAmount.toFixed(2)}</span>
        </div>
      </div>

      {/* Overtime entries */}
      <div className="space-y-2">
        {entries.map((entry, index) => (
          <div key={entry.id} className="flex items-center gap-2 p-2 border rounded-lg bg-orange-50/50 dark:bg-orange-950/20">
            {/* Entry number */}
            <Badge variant="outline" className="text-xs px-1.5">
              {index + 1}
            </Badge>

            {/* Hours input */}
            <div className="flex items-center gap-1 flex-1">
              <Input
                type="number"
                step="0.5"
                min="0"
                placeholder="0"
                value={entry.hours || ''}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  // Round to nearest 0.5
                  const rounded = Math.round(value * 2) / 2;
                  updateEntry(entry.id, 'hours', rounded);
                }}
                className="h-8 text-sm w-20"
              />
              <span className="text-xs text-muted-foreground">hrs</span>
            </div>

            {/* Factor select */}
            <div className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground">×</span>
              <Select
                value={entry.factor.toString()}
                onValueChange={(value) => updateEntry(entry.id, 'factor', parseFloat(value))}
              >
                <SelectTrigger className="h-8 w-20 text-sm">
                  <SelectValue placeholder="Factor">
                    {entry.factor}×
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1.0">1.0×</SelectItem>
                  <SelectItem value="1.5">1.5×</SelectItem>
                  <SelectItem value="2.0">2.0×</SelectItem>
                  <SelectItem value="3.0">3.0×</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Calculated amount */}
            <div className="flex items-center gap-1 min-w-[100px]">
              <Calculator className="w-3 h-3 text-muted-foreground" />
              <span className="text-sm font-medium">RM {entry.amount.toFixed(2)}</span>
            </div>

            {/* Remove button */}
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

      {/* Add entry button */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={addEntry}
        className="w-full h-8 text-xs"
      >
        <Plus className="w-3 h-3 mr-1" />
        Add Overtime Entry
      </Button>

      {/* Formula explanation */}
      <div className="text-xs text-muted-foreground p-2 bg-muted/50 rounded">
        <div className="font-medium mb-1">Calculation Formula:</div>
        <div className="font-mono">(Basic Salary ÷ 26 ÷ 7.5) × Hours × Factor</div>
        <div className="mt-1 space-y-1">
          <div>Hourly Rate = RM {safeSalary.toFixed(2)} ÷ 26 ÷ 7.5 = RM {hourlyRate.toFixed(2)}/hr</div>
          <div>Example: RM {hourlyRate.toFixed(2)} × 1 hr × 1.5 = RM {(hourlyRate * 1 * 1.5).toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
};

