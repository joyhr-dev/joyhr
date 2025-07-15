import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { ConfigurableMTDService, type TaxRateBracket } from '@/services/payroll/configurable-mtd-service';
import { Settings, Plus, Edit, Trash2, Save, X } from 'lucide-react';

export const TaxBracketManagement: React.FC = () => {
  const [brackets, setBrackets] = useState<TaxRateBracket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingBracket, setEditingBracket] = useState<TaxRateBracket | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const { toast } = useToast();

  const [newBracket, setNewBracket] = useState({
    category: '',
    min_income: 0,
    max_income: null as number | null,
    rate_percent: 0,
    fixed_tax_before: 0,
    tax_on_excess: true,
    is_active: true
  });

  useEffect(() => {
    loadTaxBrackets();
  }, []);

  const loadTaxBrackets = async () => {
    try {
      setIsLoading(true);
      const data = await ConfigurableMTDService.getAllTaxBrackets();
      setBrackets(data);
    } catch (error) {
      console.error('Error loading tax brackets:', error);
      toast({
        title: "Error",
        description: "Failed to load tax brackets.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveBracket = async (bracket: TaxRateBracket) => {
    try {
      const success = await ConfigurableMTDService.updateTaxBracket(bracket.id, bracket);
      if (success) {
        toast({
          title: "Success",
          description: "Tax bracket updated successfully.",
        });
        setEditingBracket(null);
        loadTaxBrackets();
      } else {
        toast({
          title: "Error",
          description: "Failed to update tax bracket.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error saving bracket:', error);
      toast({
        title: "Error",
        description: "Failed to save tax bracket.",
        variant: "destructive",
      });
    }
  };

  const handleAddBracket = async () => {
    try {
      const success = await ConfigurableMTDService.addTaxBracket(newBracket);
      if (success) {
        toast({
          title: "Success",
          description: "Tax bracket added successfully.",
        });
        setIsAddingNew(false);
        setNewBracket({
          category: '',
          min_income: 0,
          max_income: null,
          rate_percent: 0,
          fixed_tax_before: 0,
          tax_on_excess: true,
          is_active: true
        });
        loadTaxBrackets();
      } else {
        toast({
          title: "Error",
          description: "Failed to add tax bracket.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error adding bracket:', error);
      toast({
        title: "Error",
        description: "Failed to add tax bracket.",
        variant: "destructive",
      });
    }
  };

  const handleDeactivateBracket = async (id: number) => {
    try {
      const success = await ConfigurableMTDService.deactivateTaxBracket(id);
      if (success) {
        toast({
          title: "Success",
          description: "Tax bracket deactivated successfully.",
        });
        loadTaxBrackets();
      } else {
        toast({
          title: "Error",
          description: "Failed to deactivate tax bracket.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error deactivating bracket:', error);
      toast({
        title: "Error",
        description: "Failed to deactivate tax bracket.",
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (amount: number) => `RM${amount.toLocaleString()}`;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Tax Bracket Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">Loading tax brackets...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          LHDN 2025 Tax Bracket Management
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setIsAddingNew(true)}
            className="flex items-center gap-2"
            disabled={isAddingNew}
          >
            <Plus className="h-4 w-4" />
            Add New Bracket
          </Button>
          <Button variant="outline" onClick={loadTaxBrackets}>
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add New Bracket Form */}
        {isAddingNew && (
          <Card className="border-dashed">
            <CardHeader>
              <CardTitle className="text-lg">Add New Tax Bracket</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Category</Label>
                  <Input
                    value={newBracket.category}
                    onChange={(e) => setNewBracket({ ...newBracket, category: e.target.value })}
                    placeholder="e.g., K"
                  />
                </div>
                <div>
                  <Label>Rate (%)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={newBracket.rate_percent}
                    onChange={(e) => setNewBracket({ ...newBracket, rate_percent: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label>Min Income</Label>
                  <Input
                    type="number"
                    value={newBracket.min_income}
                    onChange={(e) => setNewBracket({ ...newBracket, min_income: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label>Max Income (leave empty for no limit)</Label>
                  <Input
                    type="number"
                    value={newBracket.max_income || ''}
                    onChange={(e) => setNewBracket({ ...newBracket, max_income: e.target.value ? parseFloat(e.target.value) : null })}
                  />
                </div>
                <div>
                  <Label>Fixed Tax Before</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={newBracket.fixed_tax_before}
                    onChange={(e) => setNewBracket({ ...newBracket, fixed_tax_before: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={newBracket.tax_on_excess}
                    onCheckedChange={(checked) => setNewBracket({ ...newBracket, tax_on_excess: checked })}
                  />
                  <Label>Tax on Excess</Label>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleAddBracket} className="flex items-center gap-2">
                  <Save className="h-4 w-4" />
                  Save Bracket
                </Button>
                <Button variant="outline" onClick={() => setIsAddingNew(false)}>
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Existing Brackets */}
        <div className="space-y-2">
          {brackets.map((bracket) => (
            <Card key={bracket.id} className={editingBracket?.id === bracket.id ? 'border-blue-500' : ''}>
              <CardContent className="pt-4">
                {editingBracket?.id === bracket.id ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Category</Label>
                        <Input
                          value={editingBracket.category}
                          onChange={(e) => setEditingBracket({ ...editingBracket, category: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label>Rate (%)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={editingBracket.rate_percent}
                          onChange={(e) => setEditingBracket({ ...editingBracket, rate_percent: parseFloat(e.target.value) || 0 })}
                        />
                      </div>
                      <div>
                        <Label>Min Income</Label>
                        <Input
                          type="number"
                          value={editingBracket.min_income}
                          onChange={(e) => setEditingBracket({ ...editingBracket, min_income: parseFloat(e.target.value) || 0 })}
                        />
                      </div>
                      <div>
                        <Label>Max Income</Label>
                        <Input
                          type="number"
                          value={editingBracket.max_income || ''}
                          onChange={(e) => setEditingBracket({ ...editingBracket, max_income: e.target.value ? parseFloat(e.target.value) : null })}
                        />
                      </div>
                      <div>
                        <Label>Fixed Tax Before</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={editingBracket.fixed_tax_before}
                          onChange={(e) => setEditingBracket({ ...editingBracket, fixed_tax_before: parseFloat(e.target.value) || 0 })}
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={editingBracket.tax_on_excess}
                          onCheckedChange={(checked) => setEditingBracket({ ...editingBracket, tax_on_excess: checked })}
                        />
                        <Label>Tax on Excess</Label>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => handleSaveBracket(editingBracket)} className="flex items-center gap-2">
                        <Save className="h-4 w-4" />
                        Save
                      </Button>
                      <Button variant="outline" onClick={() => setEditingBracket(null)}>
                        <X className="h-4 w-4" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Badge variant="secondary" className="text-lg font-bold">
                        {bracket.category}
                      </Badge>
                      <div className="text-sm">
                        <span className="font-medium">{formatCurrency(bracket.min_income)}</span>
                        {bracket.max_income && (
                          <span> - {formatCurrency(bracket.max_income)}</span>
                        )}
                        {!bracket.max_income && (
                          <span> and above</span>
                        )}
                      </div>
                      <Badge variant="outline">
                        {bracket.rate_percent}%
                      </Badge>
                      {bracket.fixed_tax_before > 0 && (
                        <span className="text-sm text-muted-foreground">
                          Fixed: {formatCurrency(bracket.fixed_tax_before)}
                        </span>
                      )}
                      {!bracket.tax_on_excess && (
                        <Badge variant="destructive">No Tax</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingBracket(bracket)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeactivateBracket(bracket.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
