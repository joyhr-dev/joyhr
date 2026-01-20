import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useCompanyData } from '@/hooks/useCompanyData';
import { supabase } from '@/integrations/supabase/client';
import { Calendar as CalendarIcon, Plus, Trash2, Edit, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

interface PublicHoliday {
  id: string;
  company_id: string;
  name: string;
  date: string;
  holiday_type: 'public' | 'company' | 'observance';
  is_mandatory: boolean;
  description?: string;
  is_recurring: boolean;
}

export const PublicHolidaysSettings = () => {
  const [holidays, setHolidays] = useState<PublicHoliday[]>([]);
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<PublicHoliday | null>(null);
  const { currentCompany } = useCompanyData();
  const { toast } = useToast();

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    date: new Date(),
    holiday_type: 'public' as 'public' | 'company' | 'observance',
    is_mandatory: true,
    description: '',
    is_recurring: false,
  });

  useEffect(() => {
    if (currentCompany) {
      fetchHolidays();
    }
  }, [currentCompany]);

  const fetchHolidays = async () => {
    if (!currentCompany) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('public_holidays')
        .select('*')
        .eq('company_id', currentCompany.id)
        .order('date', { ascending: true });

      if (error) throw error;
      setHolidays(data || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to fetch holidays',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveHoliday = async () => {
    if (!currentCompany) return;
    if (!formData.name || !formData.date) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (editingHoliday) {
        // Update existing
        const { error } = await supabase
          .from('public_holidays')
          .update({
            name: formData.name,
            date: format(formData.date, 'yyyy-MM-dd'),
            holiday_type: formData.holiday_type,
            is_mandatory: formData.is_mandatory,
            description: formData.description,
            is_recurring: formData.is_recurring,
          })
          .eq('id', editingHoliday.id);

        if (error) throw error;
        toast({
          title: 'Success',
          description: 'Holiday updated successfully',
        });
      } else {
        // Create new
        const { error } = await supabase
          .from('public_holidays')
          .insert({
            company_id: currentCompany.id,
            name: formData.name,
            date: format(formData.date, 'yyyy-MM-dd'),
            holiday_type: formData.holiday_type,
            is_mandatory: formData.is_mandatory,
            description: formData.description,
            is_recurring: formData.is_recurring,
          });

        if (error) throw error;
        toast({
          title: 'Success',
          description: 'Holiday added successfully',
        });
      }

      setIsDialogOpen(false);
      resetForm();
      fetchHolidays();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save holiday',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteHoliday = async (id: string) => {
    if (!confirm('Are you sure you want to delete this holiday?')) return;

    try {
      const { error } = await supabase
        .from('public_holidays')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast({
        title: 'Success',
        description: 'Holiday deleted successfully',
      });
      fetchHolidays();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to delete holiday',
        variant: 'destructive',
      });
    }
  };

  const handleEditHoliday = (holiday: PublicHoliday) => {
    setEditingHoliday(holiday);
    setFormData({
      name: holiday.name,
      date: new Date(holiday.date),
      holiday_type: holiday.holiday_type,
      is_mandatory: holiday.is_mandatory,
      description: holiday.description || '',
      is_recurring: holiday.is_recurring,
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      date: new Date(),
      holiday_type: 'public',
      is_mandatory: true,
      description: '',
      is_recurring: false,
    });
    setEditingHoliday(null);
  };

  const handleOpenDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const currentYear = new Date().getFullYear();
  const holidaysThisYear = holidays.filter(h => new Date(h.date).getFullYear() === currentYear);
  const publicHolidaysCount = holidaysThisYear.filter(h => h.holiday_type === 'public').length;
  const companyHolidaysCount = holidaysThisYear.filter(h => h.holiday_type === 'company').length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Public Holidays</CardTitle>
              <CardDescription>
                Manage company public holidays and observances
              </CardDescription>
            </div>
            <Button onClick={handleOpenDialog}>
              <Plus className="w-4 h-4 mr-2" />
              Add Holiday
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-600">{holidays.length}</p>
                  <p className="text-sm text-gray-600">Total Holidays</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-red-600">{publicHolidaysCount}</p>
                  <p className="text-sm text-gray-600">Public Holidays ({currentYear})</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-600">{companyHolidaysCount}</p>
                  <p className="text-sm text-gray-600">Company Holidays ({currentYear})</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Holidays List */}
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              ))}
            </div>
          ) : holidays.length > 0 ? (
            <div className="space-y-2">
              {holidays.map(holiday => (
                <div
                  key={holiday.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="text-center min-w-[60px]">
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {format(new Date(holiday.date), 'd')}
                      </p>
                      <p className="text-xs text-gray-500">
                        {format(new Date(holiday.date), 'MMM yyyy')}
                      </p>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-gray-100">{holiday.name}</p>
                      {holiday.description && (
                        <p className="text-sm text-gray-500">{holiday.description}</p>
                      )}
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant={holiday.holiday_type === 'public' ? 'default' : 'secondary'}>
                          {holiday.holiday_type}
                        </Badge>
                        {holiday.is_mandatory && (
                          <Badge variant="outline" className="text-xs">Mandatory</Badge>
                        )}
                        {holiday.is_recurring && (
                          <Badge variant="outline" className="text-xs">Recurring</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditHoliday(holiday)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteHoliday(holiday.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No holidays configured</p>
              <p className="text-sm text-gray-400 mt-2">Click "Add Holiday" to get started</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Holiday Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingHoliday ? 'Edit Holiday' : 'Add Public Holiday'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Holiday Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., New Year's Day"
              />
            </div>

            <div>
              <Label>Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(formData.date, 'PPP')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.date}
                    onSelect={(date) => date && setFormData({ ...formData, date })}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label htmlFor="type">Holiday Type</Label>
              <Select
                value={formData.holiday_type}
                onValueChange={(value: any) => setFormData({ ...formData, holiday_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public Holiday</SelectItem>
                  <SelectItem value="company">Company Holiday</SelectItem>
                  <SelectItem value="observance">Observance</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="description">Description (Optional)</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="mandatory"
                checked={formData.is_mandatory}
                onCheckedChange={(checked) => 
                  setFormData({ ...formData, is_mandatory: checked as boolean })
                }
              />
              <Label htmlFor="mandatory" className="font-normal cursor-pointer">
                Mandatory (All employees must observe)
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="recurring"
                checked={formData.is_recurring}
                onCheckedChange={(checked) => 
                  setFormData({ ...formData, is_recurring: checked as boolean })
                }
              />
              <Label htmlFor="recurring" className="font-normal cursor-pointer">
                Recurring (Repeats every year)
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveHoliday}>
              {editingHoliday ? 'Update' : 'Add'} Holiday
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};






