import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, Trash2, Settings, DollarSign, Users } from 'lucide-react';
import { MTDService, type TaxBracket } from '@/services/payroll/mtd-service';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface TaxRelief {
  id: number;
  year: number;
  relief_type: string;
  amount: number;
  category?: string;
}

export const TaxConfigurationManager: React.FC = () => {
  const [taxBrackets, setTaxBrackets] = useState<TaxBracket[]>([]);
  const [taxReliefs, setTaxReliefs] = useState<TaxRelief[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [editingBracket, setEditingBracket] = useState<TaxBracket | null>(null);
  const [editingRelief, setEditingRelief] = useState<TaxRelief | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const [bracketForm, setBracketForm] = useState({
    category: '',
    min_income: 0,
    max_income: 0,
    base_tax: 0,
    rate: 0,
    excess_over: 0
  });

  const [reliefForm, setReliefForm] = useState({
    relief_type: '',
    amount: 0,
    category: ''
  });

  useEffect(() => {
    loadTaxBrackets();
    loadTaxReliefs();
  }, [selectedYear]);

  const loadTaxBrackets = async () => {
    setIsLoading(true);
    try {
      const brackets = await MTDService.getAllTaxBrackets();
      setTaxBrackets(brackets);
    } catch (error) {
      console.error('Error loading tax brackets:', error);
      toast({
        title: "Error",
        description: "Failed to load tax brackets",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadTaxReliefs = async () => {
    try {
      const { data, error } = await supabase
        .from('tax_reliefs')
        .select('*')
        .eq('year', selectedYear)
        .order('relief_type');

      if (error) throw error;
      setTaxReliefs(data || []);
    } catch (error) {
      console.error('Error loading tax reliefs:', error);
      toast({
        title: "Error",
        description: "Failed to load tax reliefs",
        variant: "destructive",
      });
    }
  };

  const handleSaveBracket = async () => {
    try {
      const bracket = editingBracket 
        ? { ...bracketForm, id: editingBracket.id }
        : bracketForm;

      const success = await MTDService.saveTaxBracket(bracket);
      
      if (success) {
        toast({
          title: "Success",
          description: `Tax bracket ${editingBracket ? 'updated' : 'created'} successfully`,
        });
        loadTaxBrackets();
        setEditingBracket(null);
        setBracketForm({
          category: '',
          min_income: 0,
          max_income: 0,
          base_tax: 0,
          rate: 0,
          excess_over: 0
        });
      } else {
        throw new Error('Failed to save tax bracket');
      }
    } catch (error) {
      console.error('Error saving tax bracket:', error);
      toast({
        title: "Error",
        description: "Failed to save tax bracket",
        variant: "destructive",
      });
    }
  };

  const handleSaveRelief = async () => {
    try {
      const relief = {
        ...reliefForm,
        year: selectedYear,
        id: editingRelief?.id
      };

      const { error } = editingRelief
        ? await supabase.from('tax_reliefs').update(relief).eq('id', editingRelief.id)
        : await supabase.from('tax_reliefs').insert(relief);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Tax relief ${editingRelief ? 'updated' : 'created'} successfully`,
      });
      loadTaxReliefs();
      setEditingRelief(null);
      setReliefForm({
        relief_type: '',
        amount: 0,
        category: ''
      });
    } catch (error) {
      console.error('Error saving tax relief:', error);
      toast({
        title: "Error",
        description: "Failed to save tax relief",
        variant: "destructive",
      });
    }
  };

  const handleDeleteBracket = async (id: number) => {
    try {
      const success = await MTDService.deleteTaxBracket(id);
      if (success) {
        toast({
          title: "Success",
          description: "Tax bracket deleted successfully",
        });
        loadTaxBrackets();
      } else {
        throw new Error('Failed to delete tax bracket');
      }
    } catch (error) {
      console.error('Error deleting tax bracket:', error);
      toast({
        title: "Error",
        description: "Failed to delete tax bracket",
        variant: "destructive",
      });
    }
  };

  const handleDeleteRelief = async (id: number) => {
    try {
      const { error } = await supabase
        .from('tax_reliefs')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Tax relief deleted successfully",
      });
      loadTaxReliefs();
    } catch (error) {
      console.error('Error deleting tax relief:', error);
      toast({
        title: "Error",
        description: "Failed to delete tax relief",
        variant: "destructive",
      });
    }
  };

  const startEditBracket = (bracket: TaxBracket) => {
    setEditingBracket(bracket);
    setBracketForm({
      category: bracket.category,
      min_income: bracket.min_income,
      max_income: bracket.max_income || 0,
      base_tax: bracket.base_tax,
      rate: bracket.rate,
      excess_over: bracket.excess_over
    });
  };

  const startEditRelief = (relief: TaxRelief) => {
    setEditingRelief(relief);
    setReliefForm({
      relief_type: relief.relief_type,
      amount: relief.amount,
      category: relief.category || ''
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Tax Configuration Manager
          </CardTitle>
          <div className="flex items-center gap-4">
            <Label htmlFor="year">Tax Year:</Label>
            <Input
              id="year"
              type="number"
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="w-32"
              min="2020"
              max="2030"
            />
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="brackets" className="space-y-4">
        <TabsList>
          <TabsTrigger value="brackets">Tax Brackets</TabsTrigger>
          <TabsTrigger value="reliefs">Tax Reliefs</TabsTrigger>
        </TabsList>

        <TabsContent value="brackets" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Tax Brackets Management
                </CardTitle>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button onClick={() => setEditingBracket(null)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Bracket
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>
                        {editingBracket ? 'Edit Tax Bracket' : 'Add Tax Bracket'}
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="category">Category</Label>
                        <Input
                          id="category"
                          value={bracketForm.category}
                          onChange={(e) => setBracketForm({ ...bracketForm, category: e.target.value })}
                          placeholder="e.g., Individual, Married"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="min_income">Min Income (RM)</Label>
                          <Input
                            id="min_income"
                            type="number"
                            value={bracketForm.min_income}
                            onChange={(e) => setBracketForm({ ...bracketForm, min_income: parseFloat(e.target.value) })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="max_income">Max Income (RM)</Label>
                          <Input
                            id="max_income"
                            type="number"
                            value={bracketForm.max_income}
                            onChange={(e) => setBracketForm({ ...bracketForm, max_income: parseFloat(e.target.value) })}
                            placeholder="0 for no limit"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="base_tax">Base Tax (RM)</Label>
                          <Input
                            id="base_tax"
                            type="number"
                            value={bracketForm.base_tax}
                            onChange={(e) => setBracketForm({ ...bracketForm, base_tax: parseFloat(e.target.value) })}
                            step="0.01"
                          />
                        </div>
                        <div>
                          <Label htmlFor="rate">Rate (%)</Label>
                          <Input
                            id="rate"
                            type="number"
                            value={bracketForm.rate}
                            onChange={(e) => setBracketForm({ ...bracketForm, rate: parseFloat(e.target.value) })}
                            step="0.01"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="excess_over">Excess Over (RM)</Label>
                        <Input
                          id="excess_over"
                          type="number"
                          value={bracketForm.excess_over}
                          onChange={(e) => setBracketForm({ ...bracketForm, excess_over: parseFloat(e.target.value) })}
                        />
                      </div>
                      <Button onClick={handleSaveBracket} className="w-full">
                        {editingBracket ? 'Update' : 'Create'} Bracket
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Income Range</TableHead>
                    <TableHead>Base Tax</TableHead>
                    <TableHead>Rate</TableHead>
                    <TableHead>Excess Over</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {taxBrackets.map((bracket) => (
                    <TableRow key={bracket.id}>
                      <TableCell>
                        <Badge variant="outline">{bracket.category}</Badge>
                      </TableCell>
                      <TableCell>
                        RM{bracket.min_income.toLocaleString()} - {
                          bracket.max_income ? `RM${bracket.max_income.toLocaleString()}` : 'No Limit'
                        }
                      </TableCell>
                      <TableCell>RM{bracket.base_tax.toFixed(2)}</TableCell>
                      <TableCell>{bracket.rate}%</TableCell>
                      <TableCell>RM{bracket.excess_over.toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => startEditBracket(bracket)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteBracket(bracket.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reliefs" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Tax Reliefs Management - {selectedYear}
                </CardTitle>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button onClick={() => setEditingRelief(null)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Relief
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>
                        {editingRelief ? 'Edit Tax Relief' : 'Add Tax Relief'}
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="relief_type">Relief Type</Label>
                        <Input
                          id="relief_type"
                          value={reliefForm.relief_type}
                          onChange={(e) => setReliefForm({ ...reliefForm, relief_type: e.target.value })}
                          placeholder="e.g., individual, spouse, child"
                        />
                      </div>
                      <div>
                        <Label htmlFor="amount">Amount (RM)</Label>
                        <Input
                          id="amount"
                          type="number"
                          value={reliefForm.amount}
                          onChange={(e) => setReliefForm({ ...reliefForm, amount: parseFloat(e.target.value) })}
                          step="0.01"
                        />
                      </div>
                      <div>
                        <Label htmlFor="category">Category (Optional)</Label>
                        <Input
                          id="category"
                          value={reliefForm.category}
                          onChange={(e) => setReliefForm({ ...reliefForm, category: e.target.value })}
                          placeholder="KA1, KA2, KA3"
                        />
                      </div>
                      <Button onClick={handleSaveRelief} className="w-full">
                        {editingRelief ? 'Update' : 'Create'} Relief
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Relief Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {taxReliefs.map((relief) => (
                    <TableRow key={relief.id}>
                      <TableCell>
                        <Badge variant="secondary">{relief.relief_type}</Badge>
                      </TableCell>
                      <TableCell>RM{relief.amount.toLocaleString()}</TableCell>
                      <TableCell>
                        {relief.category ? (
                          <Badge variant="outline">{relief.category}</Badge>
                        ) : (
                          <span className="text-muted-foreground">All</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => startEditRelief(relief)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteRelief(relief.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};