import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Plus, Edit, Trash2, Settings } from 'lucide-react';
import { AllowanceType } from '@/types/payroll';
import { AllowanceService } from '@/services/allowance-service';
import { useCompanyData } from '@/hooks/useCompanyData';
import { toast } from 'sonner';

export const AllowanceTypesManager: React.FC = () => {
  const [allowanceTypes, setAllowanceTypes] = useState<AllowanceType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingType, setEditingType] = useState<AllowanceType | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    is_taxable: true,
    include_in_epf: true,
    include_in_socso: true,
    include_in_eis: true,
    include_in_hrdc: true,
    is_active: true
  });

  const { currentCompany } = useCompanyData();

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
      toast.error('Failed to load allowance types');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCompany?.id) return;

    setIsLoading(true);
    try {
      if (editingType) {
        // Update existing type
        await AllowanceService.updateAllowanceType(editingType.id, {
          name: formData.name,
          description: formData.description,
          is_taxable: formData.is_taxable,
          include_in_epf: formData.include_in_epf,
          include_in_socso: formData.include_in_socso,
          include_in_eis: formData.include_in_eis,
          include_in_hrdc: formData.include_in_hrdc,
          is_active: formData.is_active
        });
        toast.success('Allowance type updated successfully');
      } else {
        // Add new type
        await AllowanceService.addAllowanceType({
          company_id: currentCompany.id,
          name: formData.name,
          description: formData.description,
          is_taxable: formData.is_taxable,
          include_in_epf: formData.include_in_epf,
          include_in_socso: formData.include_in_socso,
          include_in_eis: formData.include_in_eis,
          include_in_hrdc: formData.include_in_hrdc,
          is_active: formData.is_active
        });
        toast.success('Allowance type added successfully');
      }

      resetForm();
      setIsDialogOpen(false);
      loadAllowanceTypes();
    } catch (error) {
      console.error('Error saving allowance type:', error);
      toast.error('Failed to save allowance type');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (type: AllowanceType) => {
    setEditingType(type);
    setFormData({
      name: type.name,
      description: type.description || '',
      is_taxable: type.is_taxable,
      include_in_epf: type.include_in_epf,
      include_in_socso: type.include_in_socso,
      include_in_eis: type.include_in_eis,
      include_in_hrdc: type.include_in_hrdc,
      is_active: type.is_active || true
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this allowance type? This will affect all employees using it.')) return;

    setIsLoading(true);
    try {
      await AllowanceService.deleteAllowanceType(id);
      toast.success('Allowance type deleted successfully');
      loadAllowanceTypes();
    } catch (error) {
      console.error('Error deleting allowance type:', error);
      toast.error('Failed to delete allowance type');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      is_taxable: true,
      include_in_epf: true,
      include_in_socso: true,
      include_in_eis: true,
      include_in_hrdc: true,
      is_active: true
    });
    setEditingType(null);
  };

  const toggleSwitch = (field: keyof typeof formData) => {
    if (typeof formData[field] === 'boolean') {
      setFormData(prev => ({
        ...prev,
        [field]: !prev[field]
      }));
    }
  };

  if (!currentCompany?.id) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>Company information not available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Allowance Types</CardTitle>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Allowance Type
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : allowanceTypes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No allowance types configured yet</p>
              <p className="text-sm">Click "Add Allowance Type" to get started</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Tax & Deductions</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allowanceTypes.map((type) => (
                  <TableRow key={type.id}>
                    <TableCell className="font-medium">{type.name}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {type.description || '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {type.is_taxable && (
                          <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded">
                            Taxable
                          </span>
                        )}
                        {type.include_in_epf && (
                          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                            EPF
                          </span>
                        )}
                        {type.include_in_socso && (
                          <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                            SOCSO
                          </span>
                        )}
                        {type.include_in_eis && (
                          <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded">
                            EIS
                          </span>
                        )}
                        {type.include_in_hrdc && (
                          <span className="px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded">
                            HRDC
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 text-xs rounded ${
                        type.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {type.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(type)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(type.id)}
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

      {/* Add/Edit Allowance Type Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingType ? 'Edit Allowance Type' : 'Add New Allowance Type'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Transport Allowance"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Brief description of this allowance type"
                rows={3}
              />
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="font-medium">Tax & Deduction Settings</h4>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="is_taxable">Taxable Income</Label>
                <Switch
                  id="is_taxable"
                  checked={formData.is_taxable}
                  onCheckedChange={() => toggleSwitch('is_taxable')}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="include_in_epf">Include in EPF Calculation</Label>
                <Switch
                  id="include_in_epf"
                  checked={formData.include_in_epf}
                  onCheckedChange={() => toggleSwitch('include_in_epf')}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="include_in_socso">Include in SOCSO Calculation</Label>
                <Switch
                  id="include_in_socso"
                  checked={formData.include_in_socso}
                  onCheckedChange={() => toggleSwitch('include_in_socso')}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="include_in_eis">Include in EIS Calculation</Label>
                <Switch
                  id="include_in_eis"
                  checked={formData.include_in_eis}
                  onCheckedChange={() => toggleSwitch('include_in_eis')}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="include_in_hrdc">Include in HRDC Calculation</Label>
                <Switch
                  id="include_in_hrdc"
                  checked={formData.include_in_hrdc}
                  onCheckedChange={() => toggleSwitch('include_in_hrdc')}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="is_active">Active</Label>
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={() => toggleSwitch('is_active')}
                />
              </div>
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
                {isLoading ? 'Saving...' : editingType ? 'Update' : 'Add'} Allowance Type
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
