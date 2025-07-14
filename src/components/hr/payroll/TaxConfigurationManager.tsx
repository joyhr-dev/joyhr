import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, Trash2, Settings, DollarSign, Users, Info } from 'lucide-react';
import { MTDService, type TaxBracket2025 } from '@/services/payroll/mtd-service';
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
  const [taxBrackets, setTaxBrackets] = useState<TaxBracket2025[]>([]);
  const [monthlyBrackets, setMonthlyBrackets] = useState<TaxBracket2025[]>([]);
  const [taxReliefs, setTaxReliefs] = useState<TaxRelief[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [editingRelief, setEditingRelief] = useState<TaxRelief | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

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
      const [annualBrackets, monthlyBracketsData] = await Promise.all([
        MTDService.getAllTaxBrackets(),
        MTDService.getMonthlyTaxBrackets()
      ]);
      setTaxBrackets(annualBrackets);
      setMonthlyBrackets(monthlyBracketsData);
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
            Tax Configuration Manager - LHDN 2025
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
          <TabsTrigger value="monthly">Monthly Brackets</TabsTrigger>
          <TabsTrigger value="reliefs">Tax Reliefs</TabsTrigger>
        </TabsList>

        <TabsContent value="brackets" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Annual Tax Brackets - LHDN 2025
                </CardTitle>
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Info className="h-3 w-3" />
                  Official LHDN rates
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Income Range (RM)</TableHead>
                    <TableHead>Tax Rate (%)</TableHead>
                    <TableHead>Type</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {taxBrackets.map((bracket) => (
                    <TableRow key={bracket.id}>
                      <TableCell>
                        {bracket.chargeable_income_min.toLocaleString()} - {
                          bracket.chargeable_income_max 
                            ? bracket.chargeable_income_max.toLocaleString() 
                            : 'No Limit'
                        }
                      </TableCell>
                      <TableCell>
                        <Badge variant={bracket.tax_rate === 0 ? "secondary" : "default"}>
                          {bracket.tax_rate}%
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{bracket.rate_type}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monthly" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Monthly Tax Brackets - LHDN 2025
                </CardTitle>
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Info className="h-3 w-3" />
                  For MTD calculation
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Monthly Income Range (RM)</TableHead>
                    <TableHead>Tax Rate (%)</TableHead>
                    <TableHead>Type</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {monthlyBrackets.map((bracket) => (
                    <TableRow key={bracket.id}>
                      <TableCell>
                        {bracket.chargeable_income_min.toLocaleString()} - {
                          bracket.chargeable_income_max 
                            ? bracket.chargeable_income_max.toLocaleString() 
                            : 'No Limit'
                        }
                      </TableCell>
                      <TableCell>
                        <Badge variant={bracket.tax_rate === 0 ? "secondary" : "default"}>
                          {bracket.tax_rate}%
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{bracket.rate_type}</Badge>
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