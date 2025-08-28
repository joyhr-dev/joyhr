import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Plus, Edit, Trash2, Download, Calendar, DollarSign } from 'lucide-react';
import { EmployeeAllowance, AllowanceType, AllowanceSummary } from '@/types/payroll';
import { AllowanceService } from '@/services/allowance-service';
import { useCompanyData } from '@/hooks/useCompanyData';
import { toast } from 'sonner';

interface EmployeeAllowancesManagerProps {
  employeeId: string;
  companyId: string;
  onAllowancesUpdated: () => void;
}

export const EmployeeAllowancesManager: React.FC<EmployeeAllowancesManagerProps> = ({
  employeeId,
  companyId,
  onAllowancesUpdated
}) => {
  const [allowances, setAllowances] = useState<EmployeeAllowance[]>([]);
  const [allowanceTypes, setAllowanceTypes] = useState<AllowanceType[]>([]);
  const [summary, setSummary] = useState<AllowanceSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAllowance, setEditingAllowance] = useState<EmployeeAllowance | null>(null);
  const [formData, setFormData] = useState({
    allowance_type_id: '',
    amount: 0,
    effective_date: new Date().toISOString().split('T')[0],
    end_date: '',
    notes: ''
  });

  const { currentCompany } = useCompanyData();

  // Debug logging
  console.log('🔍 EmployeeAllowancesManager rendered with:', {
    employeeId,
    companyId,
    currentCompanyId: currentCompany?.id,
    currentCompanyName: currentCompany?.name,
    allowanceTypesCount: allowanceTypes.length,
    allowancesCount: allowances.length
  });

  useEffect(() => {
    console.log('🔄 useEffect triggered with:', { employeeId, companyId });
    if (employeeId && companyId) {
      loadData();
    } else {
      console.warn('⚠️ useEffect: Missing required props:', { employeeId, companyId });
    }
  }, [employeeId, companyId]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      console.log('🔍 Loading allowance data for employee:', employeeId, 'company:', companyId);
      console.log('🔍 Current company from hook:', currentCompany?.id);
      console.log('🔍 Company ID prop:', companyId);
      
      // Check if companyId matches currentCompany.id
      if (companyId !== currentCompany?.id) {
        console.warn('⚠️ Company ID mismatch! Prop:', companyId, 'Hook:', currentCompany?.id);
      }
      
      const [allowancesData, typesData, summaryData] = await Promise.all([
        AllowanceService.getEmployeeAllowances(employeeId),
        AllowanceService.getAllowanceTypes(companyId),
        AllowanceService.getAllowanceSummary(employeeId)
      ]);

      console.log('📊 Loaded allowance data:', {
        allowances: allowancesData,
        types: typesData,
        summary: summaryData
      });

      console.log('🔄 Setting state with:', {
        allowancesCount: allowancesData.length,
        typesCount: typesData.length,
        typesData: typesData
      });
      
      setAllowances(allowancesData);
      setAllowanceTypes(typesData);
      setSummary(summaryData);
    } catch (error) {
      console.error('Error loading allowance data:', error);
      toast.error('Failed to load allowance data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (editingAllowance) {
        await AllowanceService.updateEmployeeAllowance(editingAllowance.id, {
          ...formData,
          amount: parseFloat(formData.amount.toString())
        });
        toast.success('Allowance updated successfully');
      } else {
        await AllowanceService.addEmployeeAllowance({
          employee_id: employeeId,
          company_id: companyId,
          allowance_type_id: formData.allowance_type_id,
          amount: parseFloat(formData.amount.toString()),
          effective_date: formData.effective_date,
          end_date: formData.end_date || undefined,
          is_active: true,
          notes: formData.notes
        });
        toast.success('Allowance added successfully');
      }

      resetForm();
      setIsDialogOpen(false);
      loadData();
      onAllowancesUpdated();
    } catch (error) {
      console.error('Error saving allowance:', error);
      toast.error('Failed to save allowance');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (allowance: EmployeeAllowance) => {
    setEditingAllowance(allowance);
    setFormData({
      allowance_type_id: allowance.allowance_type_id,
      amount: allowance.amount,
      effective_date: allowance.effective_date,
      end_date: allowance.end_date || '',
      notes: allowance.notes || ''
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this allowance?')) return;

    setIsLoading(true);
    try {
      await AllowanceService.deleteEmployeeAllowance(id);
      toast.success('Allowance deleted successfully');
      loadData();
      onAllowancesUpdated();
    } catch (error) {
      console.error('Error deleting allowance:', error);
      toast.error('Failed to delete allowance');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      allowance_type_id: '',
      amount: 0,
      effective_date: new Date().toISOString().split('T')[0],
      end_date: '',
      notes: ''
    });
    setEditingAllowance(null);
  };

  const handleExport = async () => {
    try {
      const csvContent = await AllowanceService.exportAllowanceReport(companyId);
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `employee_allowances_${currentCompany?.name || 'company'}_${new Date().getFullYear()}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Allowance report exported successfully');
    } catch (error) {
      console.error('Error exporting report:', error);
      toast.error('Failed to export report');
    }
  };

  const getAllowanceTypeName = (typeId: string) => {
    return allowanceTypes.find(type => type.id === typeId)?.name || 'Unknown';
  };

  const getTaxableBadge = (typeId: string) => {
    const type = allowanceTypes.find(t => t.id === typeId);
    if (!type) return null;
    
    return (
      <div className="flex gap-1">
        {type.is_taxable && <Badge variant="secondary">Taxable</Badge>}
        {type.include_in_epf && <Badge variant="outline">EPF</Badge>}
        {type.include_in_socso && <Badge variant="outline">SOCSO</Badge>}
        {type.include_in_eis && <Badge variant="outline">EIS</Badge>}
        {type.include_in_hrdc && <Badge variant="outline">HRDC</Badge>}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Debug Info */}
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm text-yellow-800">
          <strong>Debug Info:</strong> EmployeeAllowancesManager is rendering
        </p>
        <p className="text-xs text-yellow-700 mt-1">
          Employee ID: {employeeId} | Company ID: {companyId} | Current Company: {currentCompany?.id}
        </p>
        <p className="text-xs text-yellow-700">
          Allowance Types Loaded: {allowanceTypes.length} | Allowances: {allowances.length}
        </p>
      </div>

      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Monthly Allowances Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          {summary ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-primary/10 rounded-lg border-2 border-primary/20">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Total Monthly Allowances:</span>
                  <span className="text-xl font-bold text-primary">
                    RM {summary.total_amount.toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">Breakdown by Type:</h4>
                {Object.entries(summary.breakdown).map(([typeId, details]) => (
                  <div key={typeId} className="flex justify-between text-sm">
                    <span>{details.name}:</span>
                    <span className="font-medium">RM {details.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground">No allowances configured</p>
          )}
        </CardContent>
      </Card>

      {/* Allowances Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Current Allowances</CardTitle>
          <div className="flex gap-2">
            <Button onClick={handleExport} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
            <Button onClick={() => setIsDialogOpen(true)} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Allowance
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : allowances.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No allowances configured yet</p>
              <p className="text-sm">Click "Add Allowance" to get started</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Effective Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead>Tax & Deductions</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allowances.map((allowance) => (
                  <TableRow key={allowance.id}>
                    <TableCell className="font-medium">
                      {allowance.allowance_type_name}
                    </TableCell>
                    <TableCell>RM {allowance.amount.toFixed(2)}</TableCell>
                    <TableCell>{new Date(allowance.effective_date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      {allowance.end_date ? new Date(allowance.end_date).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell>{getTaxableBadge(allowance.allowance_type_id)}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {allowance.notes || '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(allowance)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(allowance.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Allowance Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingAllowance ? 'Edit Allowance' : 'Add New Allowance'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="allowance_type">Allowance Type</Label>
              <Select
                value={formData.allowance_type_id}
                onValueChange={(value) => setFormData(prev => ({ ...prev, allowance_type_id: value }))}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select allowance type" />
                </SelectTrigger>
                <SelectContent>
                  {(() => {
                    console.log('🎯 Rendering dropdown with allowanceTypes:', allowanceTypes);
                    return allowanceTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name}
                      </SelectItem>
                    ));
                  })()}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount (RM)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                placeholder="0.00"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="effective_date">Effective Date</Label>
                <Input
                  id="effective_date"
                  type="date"
                  value={formData.effective_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, effective_date: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">End Date (Optional)</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Additional notes about this allowance"
                rows={3}
              />
            </div>

            <Separator />

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Saving...' : editingAllowance ? 'Update' : 'Add'} Allowance
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
