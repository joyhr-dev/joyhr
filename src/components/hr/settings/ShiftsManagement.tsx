import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useCompanyData } from '@/hooks/useCompanyData';
import { supabase } from '@/integrations/supabase/client';
import { Plus, Trash2, Edit, Clock, Calendar } from 'lucide-react';

interface RotatingPattern {
  pattern_name: string;
  start_time: string;
  end_time: string;
  break_duration: number;
  workingDays: {
    monday: boolean;
    tuesday: boolean;
    wednesday: boolean;
    thursday: boolean;
    friday: boolean;
    saturday: boolean;
    sunday: boolean;
  };
}

interface WorkShift {
  id: string;
  company_id: string;
  name: string;
  description: string | null;
  shift_type: 'regular' | 'rotating' | 'flexible';
  start_time: string;
  end_time: string;
  break_duration: number;
  monday: boolean;
  tuesday: boolean;
  wednesday: boolean;
  thursday: boolean;
  friday: boolean;
  saturday: boolean;
  sunday: boolean;
  hours_per_day: number | null;
  hours_per_week: number | null;
  is_active: boolean;
  color: string;
}

export const ShiftsManagement = () => {
  const [shifts, setShifts] = useState<WorkShift[]>([]);
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<WorkShift | null>(null);
  const { currentCompany } = useCompanyData();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    shift_type: 'regular' as 'regular' | 'rotating' | 'flexible',
    start_time: '09:00',
    end_time: '17:00',
    break_duration: 60,
    monday: true,
    tuesday: true,
    wednesday: true,
    thursday: true,
    friday: true,
    saturday: false,
    sunday: false,
    description: '',
    color: '#3B82F6',
    total_work_hours: 40,
    rotatingPatterns: [] as RotatingPattern[],
  });

  useEffect(() => {
    if (currentCompany) {
      fetchShifts();
    }
  }, [currentCompany]);

  const fetchShifts = async () => {
    if (!currentCompany) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('work_shifts')
        .select('*')
        .eq('company_id', currentCompany.id)
        .order('name');
      if (error) throw error;
      setShifts(data || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch shifts',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      shift_type: 'regular',
      start_time: '09:00',
      end_time: '17:00',
      break_duration: 60,
      monday: true,
      tuesday: true,
      wednesday: true,
      thursday: true,
      friday: true,
      saturday: false,
      sunday: false,
      description: '',
      color: '#3B82F6',
      total_work_hours: 40,
      rotatingPatterns: [],
    });
    setEditingShift(null);
  };

  const handleOpenDialog = (shift?: WorkShift) => {
    if (shift) {
      setEditingShift(shift);
      let rotatingPatterns: RotatingPattern[] = [];
      if (shift.shift_type === 'rotating' && shift.description) {
        try {
          rotatingPatterns = JSON.parse(shift.description);
        } catch (e) {
          console.error('Failed to parse rotating patterns:', e);
        }
      }
      setFormData({
        name: shift.name,
        shift_type: shift.shift_type,
        start_time: shift.start_time || '09:00',
        end_time: shift.end_time || '17:00',
        break_duration: shift.break_duration || 60,
        monday: shift.monday,
        tuesday: shift.tuesday,
        wednesday: shift.wednesday,
        thursday: shift.thursday,
        friday: shift.friday,
        saturday: shift.saturday,
        sunday: shift.sunday,
        description: shift.shift_type === 'flexible' ? shift.description || '' : '',
        color: shift.color || '#3B82F6',
        total_work_hours: shift.hours_per_week ? Number(shift.hours_per_week) : 40,
        rotatingPatterns,
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    resetForm();
  };

  const calculateHours = (start: string, end: string, breakMins: number, workingDays: number): number => {
    const [startHour, startMin] = start.split(':').map(Number);
    const [endHour, endMin] = end.split(':').map(Number);
    const startTotal = startHour * 60 + startMin;
    const endTotal = endHour * 60 + endMin;
    const workMinutes = (endTotal - startTotal) - breakMins;
    const hoursPerDay = workMinutes / 60;
    return Number((hoursPerDay * workingDays).toFixed(2));
  };

  const handleSaveShift = async () => {
    if (!currentCompany) {
      toast({ title: 'Error', description: 'No company selected', variant: 'destructive' });
      return;
    }
    if (!formData.name.trim()) {
      toast({ title: 'Error', description: 'Please enter a shift name', variant: 'destructive' });
      return;
    }
    if (formData.shift_type === 'regular') {
      if (!formData.start_time || !formData.end_time) {
        toast({ title: 'Error', description: 'Please enter start and end times', variant: 'destructive' });
        return;
      }
    } else if (formData.shift_type === 'rotating') {
      if (formData.rotatingPatterns.length === 0) {
        toast({ title: 'Error', description: 'Please add at least one rotating pattern', variant: 'destructive' });
        return;
      }
    } else if (formData.shift_type === 'flexible') {
      if (!formData.total_work_hours || formData.total_work_hours <= 0) {
        toast({ title: 'Error', description: 'Please enter total work hours', variant: 'destructive' });
        return;
      }
    }

    setLoading(true);
    try {
      const workingDays = [formData.monday, formData.tuesday, formData.wednesday, formData.thursday, formData.friday, formData.saturday, formData.sunday].filter(Boolean).length;
      let payload: any = {
        company_id: currentCompany.id,
        name: formData.name.trim(),
        shift_type: formData.shift_type,
        color: formData.color,
        is_active: true,
      };

      if (formData.shift_type === 'regular') {
        payload.start_time = formData.start_time;
        payload.end_time = formData.end_time;
        payload.break_duration = formData.break_duration;
        payload.monday = formData.monday;
        payload.tuesday = formData.tuesday;
        payload.wednesday = formData.wednesday;
        payload.thursday = formData.thursday;
        payload.friday = formData.friday;
        payload.saturday = formData.saturday;
        payload.sunday = formData.sunday;
      } else if (formData.shift_type === 'rotating') {
        const firstPattern = formData.rotatingPatterns[0];
        payload.start_time = firstPattern.start_time;
        payload.end_time = firstPattern.end_time;
        payload.break_duration = firstPattern.break_duration;
        payload.monday = firstPattern.workingDays.monday;
        payload.tuesday = firstPattern.workingDays.tuesday;
        payload.wednesday = firstPattern.workingDays.wednesday;
        payload.thursday = firstPattern.workingDays.thursday;
        payload.friday = firstPattern.workingDays.friday;
        payload.saturday = firstPattern.workingDays.saturday;
        payload.sunday = firstPattern.workingDays.sunday;
        payload.description = JSON.stringify(formData.rotatingPatterns);
        let totalHours = 0;
        formData.rotatingPatterns.forEach(pattern => {
          const days = Object.values(pattern.workingDays).filter(Boolean).length;
          totalHours += calculateHours(pattern.start_time, pattern.end_time, pattern.break_duration, days);
        });
        payload.hours_per_week = Number((totalHours / formData.rotatingPatterns.length).toFixed(2));
      } else if (formData.shift_type === 'flexible') {
        payload.start_time = '00:00';
        payload.end_time = '00:00';
        payload.break_duration = 0;
        payload.monday = true;
        payload.tuesday = true;
        payload.wednesday = true;
        payload.thursday = true;
        payload.friday = true;
        payload.saturday = false;
        payload.sunday = false;
        payload.hours_per_week = formData.total_work_hours;
        payload.description = formData.description || `Total work hours: ${formData.total_work_hours} hours per week (including break hours)`;
      }

      if (payload.hours_per_week && payload.hours_per_week > 45) {
        toast({ title: 'Validation Error', description: 'Shift exceeds Malaysian Employment Act limit of 45 hours per week', variant: 'destructive' });
        setLoading(false);
        return;
      }

      if (editingShift) {
        const { error } = await supabase.from('work_shifts').update(payload).eq('id', editingShift.id);
        if (error) throw error;
        toast({ title: 'Success', description: 'Shift updated successfully' });
      } else {
        const { error } = await supabase.from('work_shifts').insert(payload);
        if (error) throw error;
        toast({ title: 'Success', description: 'Shift created successfully' });
      }

      handleCloseDialog();
      fetchShifts();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to save shift', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteShift = async (id: string) => {
    if (!confirm('Are you sure you want to delete this shift?')) return;
    setLoading(true);
    try {
      const { error } = await supabase.from('work_shifts').update({ is_active: false }).eq('id', id);
      if (error) throw error;
      toast({ title: 'Success', description: 'Shift deleted successfully' });
      fetchShifts();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to delete shift', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const addRotatingPattern = () => {
    setFormData(prev => ({
      ...prev,
      rotatingPatterns: [...prev.rotatingPatterns, {
        pattern_name: `Pattern ${prev.rotatingPatterns.length + 1}`,
        start_time: '09:00',
        end_time: '17:00',
        break_duration: 60,
        workingDays: { monday: true, tuesday: true, wednesday: true, thursday: true, friday: true, saturday: false, sunday: false },
      }],
    }));
  };

  const updateRotatingPattern = (index: number, field: string, value: any) => {
    setFormData(prev => {
      const patterns = [...prev.rotatingPatterns];
      if (field.startsWith('workingDays.')) {
        const day = field.split('.')[1];
        patterns[index] = { ...patterns[index], workingDays: { ...patterns[index].workingDays, [day]: value } };
      } else {
        patterns[index] = { ...patterns[index], [field]: value };
      }
      return { ...prev, rotatingPatterns: patterns };
    });
  };

  const removeRotatingPattern = (index: number) => {
    setFormData(prev => ({ ...prev, rotatingPatterns: prev.rotatingPatterns.filter((_, i) => i !== index) }));
  };

  const getWorkingDaysCount = () => {
    return [formData.monday, formData.tuesday, formData.wednesday, formData.thursday, formData.friday, formData.saturday, formData.sunday].filter(Boolean).length;
  };

  const getCalculatedHours = () => {
    if (formData.shift_type === 'regular') {
      const workingDays = getWorkingDaysCount();
      return calculateHours(formData.start_time, formData.end_time, formData.break_duration, workingDays);
    } else if (formData.shift_type === 'flexible') {
      return formData.total_work_hours;
    }
    return 0;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Shift Management</CardTitle>
              <CardDescription>Create and manage work shifts. Malaysian Employment Act: Maximum 45 hours per week.</CardDescription>
            </div>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="w-4 h-4 mr-2" />
              Add Shift
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading && !shifts.length ? (
            <div className="text-center py-8">Loading shifts...</div>
          ) : shifts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No shifts found. Click "Add Shift" to create one.</div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {shifts.map((shift) => (
                <Card key={shift.id} className="relative">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{shift.name}</CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" style={{ borderColor: shift.color, color: shift.color }}>{shift.shift_type}</Badge>
                          {!shift.is_active && <Badge variant="secondary">Inactive</Badge>}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(shift)}><Edit className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteShift(shift.id)}><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      {shift.shift_type === 'regular' && (
                        <>
                          <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-gray-500" /><span>{shift.start_time} - {shift.end_time}</span></div>
                          <div>Break: {shift.break_duration} minutes</div>
                        </>
                      )}
                      {shift.shift_type === 'rotating' && (
                        <div className="text-gray-600">{shift.description ? JSON.parse(shift.description).length : 0} pattern(s)</div>
                      )}
                      {shift.shift_type === 'flexible' && (
                        <div className="text-gray-600">{shift.hours_per_week} hours/week</div>
                      )}
                      <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-gray-500" /><span>{shift.hours_per_week || 0} hrs/week</span></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingShift ? 'Edit Shift' : 'Create New Shift'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-4">
              <div><Label htmlFor="name">Shift Name *</Label><Input id="name" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="e.g., Morning Shift, Day Shift" /></div>
              <div><Label htmlFor="shift_type">Shift Type *</Label><Select value={formData.shift_type} onValueChange={(value: 'regular' | 'rotating' | 'flexible') => setFormData(prev => ({ ...prev, shift_type: value }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="regular">Regular</SelectItem><SelectItem value="rotating">Rotating</SelectItem><SelectItem value="flexible">Flexible</SelectItem></SelectContent></Select></div>
              <div><Label htmlFor="color">Color</Label><Input id="color" type="color" value={formData.color} onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))} className="w-20 h-10" /></div>
            </div>
            {formData.shift_type === 'regular' && (
              <div className="space-y-4 border-t pt-4">
                <h3 className="font-semibold">Regular Shift Configuration</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label htmlFor="start_time">Start Time *</Label><Input id="start_time" type="time" value={formData.start_time} onChange={(e) => setFormData(prev => ({ ...prev, start_time: e.target.value }))} /></div>
                  <div><Label htmlFor="end_time">End Time *</Label><Input id="end_time" type="time" value={formData.end_time} onChange={(e) => setFormData(prev => ({ ...prev, end_time: e.target.value }))} /></div>
                </div>
                <div><Label htmlFor="break_duration">Break Duration (minutes) *</Label><Input id="break_duration" type="number" value={formData.break_duration} onChange={(e) => setFormData(prev => ({ ...prev, break_duration: Number(e.target.value) }))} min="0" /></div>
                <div><Label>Working Days *</Label><div className="grid grid-cols-4 gap-4 mt-2">{['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => (<div key={day} className="flex items-center space-x-2"><Checkbox id={day} checked={formData[day as keyof typeof formData] as boolean} onCheckedChange={(checked) => setFormData(prev => ({ ...prev, [day]: checked }))} /><Label htmlFor={day} className="font-normal cursor-pointer capitalize">{day}</Label></div>))}</div></div>
                <div className="bg-blue-50 p-3 rounded-md"><p className="text-sm text-blue-800"><strong>Calculated:</strong> {getCalculatedHours()} hours per week{getCalculatedHours() > 45 && (<span className="text-red-600 ml-2">(Exceeds 45-hour limit!)</span>)}</p></div>
              </div>
            )}
            {formData.shift_type === 'rotating' && (
              <div className="space-y-4 border-t pt-4">
                <div className="flex items-center justify-between"><h3 className="font-semibold">Rotating Shift Builder</h3><Button type="button" onClick={addRotatingPattern} size="sm"><Plus className="w-4 h-4 mr-2" />Add Pattern</Button></div>
                {formData.rotatingPatterns.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 border-2 border-dashed rounded-md">No patterns added. Click "Add Pattern" to create a rotating shift pattern.</div>
                ) : (
                  <div className="space-y-4">
                    {formData.rotatingPatterns.map((pattern, index) => (
                      <Card key={index} className="p-4">
                        <div className="flex items-start justify-between mb-4"><h4 className="font-medium">Pattern {index + 1}</h4><Button type="button" variant="ghost" size="sm" onClick={() => removeRotatingPattern(index)}><Trash2 className="w-4 h-4" /></Button></div>
                        <div className="space-y-4">
                          <div><Label>Pattern Name</Label><Input value={pattern.pattern_name} onChange={(e) => updateRotatingPattern(index, 'pattern_name', e.target.value)} placeholder="e.g., Week 1, Morning Pattern" /></div>
                          <div className="grid grid-cols-2 gap-4">
                            <div><Label>Start Time *</Label><Input type="time" value={pattern.start_time} onChange={(e) => updateRotatingPattern(index, 'start_time', e.target.value)} /></div>
                            <div><Label>End Time *</Label><Input type="time" value={pattern.end_time} onChange={(e) => updateRotatingPattern(index, 'end_time', e.target.value)} /></div>
                          </div>
                          <div><Label>Break Duration (minutes)</Label><Input type="number" value={pattern.break_duration} onChange={(e) => updateRotatingPattern(index, 'break_duration', Number(e.target.value))} min="0" /></div>
                          <div><Label>Working Days</Label><div className="grid grid-cols-4 gap-4 mt-2">{['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => (<div key={day} className="flex items-center space-x-2"><Checkbox checked={pattern.workingDays[day as keyof typeof pattern.workingDays]} onCheckedChange={(checked) => updateRotatingPattern(index, `workingDays.${day}`, checked)} /><Label className="font-normal cursor-pointer capitalize text-sm">{day}</Label></div>))}</div></div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}
            {formData.shift_type === 'flexible' && (
              <div className="space-y-4 border-t pt-4">
                <h3 className="font-semibold">Flexible Shift Configuration</h3>
                <div><Label htmlFor="total_work_hours">Total Work Hours per Week *</Label><Input id="total_work_hours" type="number" value={formData.total_work_hours} onChange={(e) => setFormData(prev => ({ ...prev, total_work_hours: Number(e.target.value) }))} min="0" max="45" step="0.5" /><p className="text-xs text-gray-500 mt-1">Total hours including break hours. Maximum 45 hours per week (Malaysian Employment Act).</p></div>
                <div><Label htmlFor="description">Description (Include Break Hours Info)</Label><Textarea id="description" value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} placeholder="e.g., Total work hours: 40 hours per week. Break hours: 1 hour per day (30 min lunch + 30 min rest)." rows={3} /></div>
                {formData.total_work_hours > 45 && (<div className="bg-red-50 p-3 rounded-md"><p className="text-sm text-red-800">âš ï¸ Exceeds Malaysian Employment Act limit of 45 hours per week!</p></div>)}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>Cancel</Button>
            <Button onClick={handleSaveShift} disabled={loading}>{loading ? 'Saving...' : editingShift ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};