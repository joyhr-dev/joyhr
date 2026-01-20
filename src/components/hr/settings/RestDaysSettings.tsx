import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useCompanyData } from '@/hooks/useCompanyData';
import { supabase } from '@/integrations/supabase/client';
import { Calendar, Clock, Save, AlertCircle } from 'lucide-react';

interface CompanyWorkingDays {
  id?: string;
  company_id: string;
  monday: boolean;
  tuesday: boolean;
  wednesday: boolean;
  thursday: boolean;
  friday: boolean;
  saturday: boolean;
  sunday: boolean;
  work_hours_start: string;
  work_hours_end: string;
  break_hours_start: string;
  break_hours_end: string;
  total_work_hours_per_day: number;
  timezone: string;
}

export const RestDaysSettings = () => {
  const [workingDays, setWorkingDays] = useState<CompanyWorkingDays>({
    company_id: '',
    monday: true,
    tuesday: true,
    wednesday: true,
    thursday: true,
    friday: true,
    saturday: false,
    sunday: false,
    work_hours_start: '09:00',
    work_hours_end: '17:00',
    break_hours_start: '12:00',
    break_hours_end: '13:00',
    total_work_hours_per_day: 8.0,
    timezone: 'Asia/Kuala_Lumpur',
  });
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { currentCompany } = useCompanyData();
  const { toast } = useToast();

  useEffect(() => {
    if (currentCompany) {
      fetchWorkingDays();
    }
  }, [currentCompany]);

  const fetchWorkingDays = async () => {
    if (!currentCompany) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('company_working_days')
        .select('*')
        .eq('company_id', currentCompany.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      
      if (data) {
        setWorkingDays({
          ...data,
          company_id: currentCompany.id,
        });
      } else {
        // No data yet, use defaults with current company_id
        setWorkingDays(prev => ({ ...prev, company_id: currentCompany.id }));
      }
    } catch (error: any) {
      console.error('Error fetching working days:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!currentCompany) return;

    setSaving(true);
    try {
      const { data: existing } = await supabase
        .from('company_working_days')
        .select('id')
        .eq('company_id', currentCompany.id)
        .single();

      if (existing) {
        // Update
        const { error } = await supabase
          .from('company_working_days')
          .update({
            monday: workingDays.monday,
            tuesday: workingDays.tuesday,
            wednesday: workingDays.wednesday,
            thursday: workingDays.thursday,
            friday: workingDays.friday,
            saturday: workingDays.saturday,
            sunday: workingDays.sunday,
            work_hours_start: workingDays.work_hours_start,
            work_hours_end: workingDays.work_hours_end,
            break_hours_start: workingDays.break_hours_start,
            break_hours_end: workingDays.break_hours_end,
            total_work_hours_per_day: workingDays.total_work_hours_per_day,
            timezone: workingDays.timezone,
          })
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        // Insert
        const { error } = await supabase
          .from('company_working_days')
          .insert({
            company_id: currentCompany.id,
            ...workingDays,
          });

        if (error) throw error;
      }

      toast({
        title: 'Success',
        description: 'Working days settings saved successfully',
      });
      fetchWorkingDays();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save settings',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleDay = (day: keyof Pick<CompanyWorkingDays, 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'>) => {
    setWorkingDays(prev => ({ ...prev, [day]: !prev[day] }));
  };

  const workingDaysCount = [
    workingDays.monday,
    workingDays.tuesday,
    workingDays.wednesday,
    workingDays.thursday,
    workingDays.friday,
    workingDays.saturday,
    workingDays.sunday,
  ].filter(Boolean).length;

  const restDaysCount = 7 - workingDaysCount;

  const days = [
    { key: 'monday', label: 'Monday', short: 'Mon' },
    { key: 'tuesday', label: 'Tuesday', short: 'Tue' },
    { key: 'wednesday', label: 'Wednesday', short: 'Wed' },
    { key: 'thursday', label: 'Thursday', short: 'Thu' },
    { key: 'friday', label: 'Friday', short: 'Fri' },
    { key: 'saturday', label: 'Saturday', short: 'Sat' },
    { key: 'sunday', label: 'Sunday', short: 'Sun' },
  ] as const;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Working Days & Rest Days</CardTitle>
          <CardDescription>
            Configure your company's working schedule. Time tracking and attendance will be paused on rest days.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Summary */}
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-600">{workingDaysCount}</p>
                  <p className="text-sm text-gray-600">Working Days per Week</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-600">{restDaysCount}</p>
                  <p className="text-sm text-gray-600">Rest Days per Week</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Days Selection */}
          <div>
            <Label className="text-base font-semibold mb-3 block">Select Working Days</Label>
            <div className="grid grid-cols-7 gap-2">
              {days.map((day) => (
                <div
                  key={day.key}
                  onClick={() => toggleDay(day.key)}
                  className={`
                    p-4 rounded-lg border-2 cursor-pointer transition-all text-center
                    ${workingDays[day.key]
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-500 dark:border-green-600'
                      : 'bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-600 opacity-50'
                    }
                    hover:scale-105
                  `}
                >
                  <p className="text-xs font-medium text-gray-600 dark:text-gray-400">{day.short}</p>
                  <div className="mt-1">
                    {workingDays[day.key] ? (
                      <div className="w-6 h-6 mx-auto bg-green-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    ) : (
                      <div className="w-6 h-6 mx-auto bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              ℹ️ Time tracking and attendance will be automatically paused on rest days
            </p>
          </div>

          {/* Working Hours */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="work-start">Work Hours Start</Label>
              <Input
                id="work-start"
                type="time"
                value={workingDays.work_hours_start}
                onChange={(e) => setWorkingDays({ ...workingDays, work_hours_start: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="work-end">Work Hours End</Label>
              <Input
                id="work-end"
                type="time"
                value={workingDays.work_hours_end}
                onChange={(e) => setWorkingDays({ ...workingDays, work_hours_end: e.target.value })}
              />
            </div>
          </div>

          {/* Break Hours */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="break-start">Break Start</Label>
              <Input
                id="break-start"
                type="time"
                value={workingDays.break_hours_start}
                onChange={(e) => setWorkingDays({ ...workingDays, break_hours_start: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="break-end">Break End</Label>
              <Input
                id="break-end"
                type="time"
                value={workingDays.break_hours_end}
                onChange={(e) => setWorkingDays({ ...workingDays, break_hours_end: e.target.value })}
              />
            </div>
          </div>

          {/* Total Hours */}
          <div>
            <Label htmlFor="total-hours">Total Work Hours per Day</Label>
            <Input
              id="total-hours"
              type="number"
              step="0.5"
              min="1"
              max="24"
              value={workingDays.total_work_hours_per_day}
              onChange={(e) => setWorkingDays({ ...workingDays, total_work_hours_per_day: parseFloat(e.target.value) })}
            />
          </div>

          {/* Important Notice */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800 dark:text-blue-200">
                <p className="font-medium mb-1">Automatic Time Tracking Pause</p>
                <p>Time tracking and attendance recording will be automatically paused on:</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Rest days (selected above)</li>
                  <li>Public holidays</li>
                  <li>Company holidays</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="pt-4">
            <Button 
              onClick={handleSave} 
              disabled={saving || loading}
              className="w-full"
            >
              <Save className="w-4 h-4 mr-2" />
              {saving ? 'Saving...' : 'Save Working Days Settings'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};






