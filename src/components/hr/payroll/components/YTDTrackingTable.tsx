import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Save, Calendar } from 'lucide-react';
import { MonthlyDataEntry } from '@/types/payroll';

interface YTDTrackingTableProps {
  title: string;
  fieldName: string;
  monthlyData: MonthlyDataEntry[];
  onDataChange: (data: MonthlyDataEntry[]) => void;
  year: number;
  totalLabel?: string;
  currency?: boolean;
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

export const YTDTrackingTable: React.FC<YTDTrackingTableProps> = ({
  title,
  fieldName,
  monthlyData,
  onDataChange,
  year,
  totalLabel = 'Total',
  currency = true
}) => {
  const [newEntry, setNewEntry] = useState<Partial<MonthlyDataEntry>>({
    month: new Date().getMonth() + 1,
    year: year,
    amount: 0,
    notes: ''
  });

  const [editingId, setEditingId] = useState<string | null>(null);

  // Initialize data for all months if empty
  useEffect(() => {
    if (monthlyData.length === 0) {
      const initialData = MONTHS.map(month => ({
        month: month.value,
        year: year,
        amount: 0,
        notes: '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));
      onDataChange(initialData);
    }
  }, [monthlyData.length, year, onDataChange]);

  const handleAddEntry = () => {
    if (!newEntry.month || newEntry.amount === undefined) return;

    const entry: MonthlyDataEntry = {
      month: newEntry.month,
      year: year,
      amount: newEntry.amount || 0,
      notes: newEntry.notes || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const updatedData = monthlyData.map(item => 
      item.month === entry.month ? entry : item
    );
    
    onDataChange(updatedData);
    
    // Reset form
    setNewEntry({
      month: new Date().getMonth() + 1,
      year: year,
      amount: 0,
      notes: ''
    });
  };

  const handleUpdateEntry = (month: number, field: keyof MonthlyDataEntry, value: any) => {
    const updatedData = monthlyData.map(item => 
      item.month === month 
        ? { ...item, [field]: value, updated_at: new Date().toISOString() }
        : item
    );
    onDataChange(updatedData);
  };

  const handleDeleteEntry = (month: number) => {
    const updatedData = monthlyData.map(item => 
      item.month === month 
        ? { ...item, amount: 0, notes: '', updated_at: new Date().toISOString() }
        : item
    );
    onDataChange(updatedData);
  };

  const getTotalAmount = () => {
    return monthlyData.reduce((sum, entry) => sum + (entry.amount || 0), 0);
  };

  const getMonthLabel = (month: number) => {
    return MONTHS.find(m => m.value === month)?.label || `Month ${month}`;
  };

  const getMonthData = (month: number) => {
    return monthlyData.find(item => item.month === month) || {
      month,
      year,
      amount: 0,
      notes: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          {title}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Track monthly data for {fieldName} - Year {year}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add/Edit Entry Form */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 border rounded-lg bg-muted/30">
          <div className="space-y-2">
            <Label className="text-xs">Month</Label>
            <Select
              value={newEntry.month?.toString()}
              onValueChange={(value) => setNewEntry({ ...newEntry, month: parseInt(value) })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select month" />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((month) => (
                  <SelectItem key={month.value} value={month.value.toString()}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Amount {currency ? '(RM)' : ''}</Label>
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

          <div className="space-y-2">
            <Label className="text-xs">&nbsp;</Label>
            <Button
              onClick={handleAddEntry}
              disabled={!newEntry.month || newEntry.amount === undefined}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Update
            </Button>
          </div>
        </div>

        {/* Monthly Data Table */}
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month</TableHead>
                <TableHead>Amount {currency ? '(RM)' : ''}</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MONTHS.map((month) => {
                const monthData = getMonthData(month.value);
                return (
                  <TableRow key={month.value}>
                    <TableCell className="font-medium">
                      {month.label}
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        value={monthData.amount || 0}
                        onChange={(e) => handleUpdateEntry(month.value, 'amount', parseFloat(e.target.value) || 0)}
                        className="w-24"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        value={monthData.notes || ''}
                        onChange={(e) => handleUpdateEntry(month.value, 'notes', e.target.value)}
                        placeholder="Notes"
                        className="w-32"
                      />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {monthData.updated_at 
                        ? new Date(monthData.updated_at).toLocaleDateString()
                        : 'Not set'
                      }
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteEntry(month.value)}
                        className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Total Summary */}
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="font-medium text-blue-800">{totalLabel}:</span>
            <span className="font-bold text-blue-800 text-lg">
              {currency ? 'RM ' : ''}{getTotalAmount().toFixed(2)}
            </span>
          </div>
          <p className="text-xs text-blue-600 mt-1">
            This total will be used as {fieldName} in Python MTD calculations
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
