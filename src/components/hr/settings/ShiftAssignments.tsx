import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { useCompanyData } from '@/hooks/useCompanyData';
import { supabase } from '@/integrations/supabase/client';
import { Users, Plus, Trash2, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface EmployeeGroup {
  id: string;
  name: string;
  description?: string;
}

interface WorkShift {
  id: string;
  name: string;
  color: string;
  hours_per_week: number;
}

interface ShiftAssignment {
  id: string;
  employee_group_id: string;
  shift_id: string;
  effective_from: string;
  effective_to?: string;
  is_primary: boolean;
  employee_group: EmployeeGroup;
  shift: WorkShift;
}

export const ShiftAssignments = () => {
  const [assignments, setAssignments] = useState<ShiftAssignment[]>([]);
  const [groups, setGroups] = useState<EmployeeGroup[]>([]);
  const [shifts, setShifts] = useState<WorkShift[]>([]);
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { currentCompany } = useCompanyData();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    employee_group_id: '',
    shift_id: '',
    effective_from: new Date(),
    effective_to: null as Date | null,
    is_primary: true,
  });

  useEffect(() => {
    if (currentCompany) {
      fetchData();
    }
  }, [currentCompany]);

  const fetchData = async () => {
    if (!currentCompany) return;

    setLoading(true);
    try {
      // Fetch assignments with joins
      const { data: assignmentsData, error: assignError } = await supabase
        .from('employee_group_shifts')
        .select(`
          *,
          employee_group:employee_groups(id, name, description),
          shift:work_shifts(id, name, color, hours_per_week)
        `)
        .order('effective_from', { ascending: false });

      if (assignError) throw assignError;

      // Fetch employee groups
      const { data: groupsData, error: groupsError } = await supabase
        .from('employee_groups')
        .select('*')
        .eq('company_id', currentCompany.id)
        .eq('is_active', true);

      if (groupsError) throw groupsError;

      // Fetch shifts
      const { data: shiftsData, error: shiftsError } = await supabase
        .from('work_shifts')
        .select('id, name, color, hours_per_week')
        .eq('company_id', currentCompany.id)
        .eq('is_active', true);

      if (shiftsError) throw shiftsError;

      setAssignments((assignmentsData as any) || []);
      setGroups(groupsData || []);
      setShifts(shiftsData || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to fetch shift assignments',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAssignment = async () => {
    if (!formData.employee_group_id || !formData.shift_id) {
      toast({
        title: 'Validation Error',
        description: 'Please select both employee group and shift',
        variant: 'destructive',
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('employee_group_shifts')
        .insert({
          employee_group_id: formData.employee_group_id,
          shift_id: formData.shift_id,
          effective_from: format(formData.effective_from, 'yyyy-MM-dd'),
          effective_to: formData.effective_to ? format(formData.effective_to, 'yyyy-MM-dd') : null,
          is_primary: formData.is_primary,
        });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Shift assigned to employee group successfully',
      });

      setIsDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create assignment',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteAssignment = async (id: string) => {
    if (!confirm('Remove this shift assignment?')) return;

    try {
      const { error } = await supabase
        .from('employee_group_shifts')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast({
        title: 'Success',
        description: 'Shift assignment removed',
      });
      fetchData();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to delete assignment',
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setFormData({
      employee_group_id: '',
      shift_id: '',
      effective_from: new Date(),
      effective_to: null,
      is_primary: true,
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Shift Assignments</CardTitle>
              <CardDescription>
                Assign work shifts to employee groups
              </CardDescription>
            </div>
            <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} disabled={groups.length === 0 || shifts.length === 0}>
              <Plus className="w-4 h-4 mr-2" />
              Assign Shift
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {groups.length === 0 || shifts.length === 0 ? (
            <Alert>
              <AlertDescription>
                {groups.length === 0 && 'Create employee groups first in Groups Management. '}
                {shifts.length === 0 && 'Create work shifts first in Shifts tab.'}
              </AlertDescription>
            </Alert>
          ) : assignments.length > 0 ? (
            <div className="space-y-3">
              {assignments.map(assignment => (
                <div
                  key={assignment.id}
                  className="p-4 border rounded-lg flex items-center justify-between"
                  style={{ borderLeftColor: assignment.shift.color, borderLeftWidth: '4px' }}
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <Users className="w-4 h-4 text-gray-500" />
                      <h4 className="font-semibold">{assignment.employee_group.name}</h4>
                      <span className="text-gray-400">→</span>
                      <Clock className="w-4 h-4" style={{ color: assignment.shift.color }} />
                      <span className="font-medium">{assignment.shift.name}</span>
                      {assignment.is_primary && (
                        <Badge variant="default" className="text-xs">Primary</Badge>
                      )}
                    </div>
                    <div className="text-sm text-gray-600">
                      <p>
                        Effective: {format(new Date(assignment.effective_from), 'MMM d, yyyy')}
                        {assignment.effective_to && ` - ${format(new Date(assignment.effective_to), 'MMM d, yyyy')}`}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {assignment.shift.hours_per_week}h per week
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteAssignment(assignment.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No shift assignments yet</p>
              <p className="text-sm text-gray-400 mt-2">Click "Assign Shift" to get started</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assignment Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Shift to Employee Group</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="group">Employee Group *</Label>
              <Select
                value={formData.employee_group_id}
                onValueChange={(value) => setFormData({ ...formData, employee_group_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select employee group" />
                </SelectTrigger>
                <SelectContent>
                  {groups.map(group => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="shift">Work Shift *</Label>
              <Select
                value={formData.shift_id}
                onValueChange={(value) => setFormData({ ...formData, shift_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select shift" />
                </SelectTrigger>
                <SelectContent>
                  {shifts.map(shift => (
                    <SelectItem key={shift.id} value={shift.id}>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded" style={{ backgroundColor: shift.color }}></div>
                        <span>{shift.name}</span>
                        <span className="text-gray-500 text-sm">({shift.hours_per_week}h/week)</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Effective From *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(formData.effective_from, 'PPP')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.effective_from}
                    onSelect={(date) => date && setFormData({ ...formData, effective_from: date })}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label>Effective To (Optional)</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.effective_to ? format(formData.effective_to, 'PPP') : 'No end date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.effective_to || undefined}
                    onSelect={(date) => setFormData({ ...formData, effective_to: date || null })}
                  />
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full"
                    onClick={() => setFormData({ ...formData, effective_to: null })}
                  >
                    Clear Date
                  </Button>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveAssignment}>
              Assign Shift
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};






