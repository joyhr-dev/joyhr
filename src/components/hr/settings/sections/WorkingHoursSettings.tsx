
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Clock, Save, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface WorkSchedule {
  id: string;
  name: string;
  standardHours: number;
  startTime: string;
  endTime: string;
  lunchBreakDuration: number;
  workingDays: string[];
  isDefault: boolean;
  isFlexible: boolean;
}

export const WorkingHoursSettings = () => {
  const { toast } = useToast();
  
  const [schedules, setSchedules] = useState<WorkSchedule[]>([
    {
      id: "1",
      name: "Standard Office Hours",
      standardHours: 8,
      startTime: "09:00",
      endTime: "17:00",
      lunchBreakDuration: 60,
      workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      isDefault: true,
      isFlexible: false
    },
    {
      id: "2",
      name: "Flexible Hours",
      standardHours: 8,
      startTime: "08:00",
      endTime: "18:00",
      lunchBreakDuration: 60,
      workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      isDefault: false,
      isFlexible: true
    }
  ]);

  const [overtimeSettings, setOvertimeSettings] = useState({
    enableOvertime: true,
    overtimeMultiplier: 1.5,
    maxOvertimePerDay: 4,
    maxOvertimePerWeek: 12,
    requireApproval: true
  });

  const [breakSettings, setBreakSettings] = useState({
    enableBreakTracking: true,
    minimumBreakDuration: 30,
    maximumBreakDuration: 120,
    automaticBreakDeduction: true
  });

  const [newSchedule, setNewSchedule] = useState({
    name: "",
    standardHours: 8,
    startTime: "09:00",
    endTime: "17:00",
    lunchBreakDuration: 60
  });

  const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const addSchedule = () => {
    if (newSchedule.name.trim()) {
      const schedule: WorkSchedule = {
        id: Date.now().toString(),
        ...newSchedule,
        workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        isDefault: false,
        isFlexible: false
      };
      setSchedules([...schedules, schedule]);
      setNewSchedule({ name: "", standardHours: 8, startTime: "09:00", endTime: "17:00", lunchBreakDuration: 60 });
      toast({
        title: "Schedule Added",
        description: `${newSchedule.name} has been added successfully.`,
      });
    }
  };

  const removeSchedule = (id: string) => {
    setSchedules(schedules.filter(schedule => schedule.id !== id));
    toast({
      title: "Schedule Removed",
      description: "Work schedule has been removed successfully.",
    });
  };

  const toggleWorkingDay = (scheduleId: string, day: string) => {
    setSchedules(schedules.map(schedule => {
      if (schedule.id === scheduleId) {
        const workingDays = schedule.workingDays.includes(day)
          ? schedule.workingDays.filter(d => d !== day)
          : [...schedule.workingDays, day];
        return { ...schedule, workingDays };
      }
      return schedule;
    }));
  };

  const setDefaultSchedule = (id: string) => {
    setSchedules(schedules.map(schedule => ({
      ...schedule,
      isDefault: schedule.id === id
    })));
    toast({
      title: "Default Schedule Set",
      description: "Default work schedule has been updated.",
    });
  };

  const handleSave = () => {
    toast({
      title: "Working Hours Updated",
      description: "All working hours settings have been saved successfully.",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-green-600" />
            <span>Work Schedules</span>
          </CardTitle>
          <CardDescription>Configure different work schedules for your organization</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-2">
            <Input
              placeholder="Schedule name"
              value={newSchedule.name}
              onChange={(e) => setNewSchedule({...newSchedule, name: e.target.value})}
            />
            <Input
              type="number"
              placeholder="Hours"
              value={newSchedule.standardHours}
              onChange={(e) => setNewSchedule({...newSchedule, standardHours: Number(e.target.value)})}
            />
            <Input
              type="time"
              value={newSchedule.startTime}
              onChange={(e) => setNewSchedule({...newSchedule, startTime: e.target.value})}
            />
            <Input
              type="time"
              value={newSchedule.endTime}
              onChange={(e) => setNewSchedule({...newSchedule, endTime: e.target.value})}
            />
            <Button onClick={addSchedule} size="icon">
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-4">
            {schedules.map((schedule) => (
              <div key={schedule.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium">{schedule.name}</h4>
                    {schedule.isDefault && <Badge variant="default">Default</Badge>}
                    {schedule.isFlexible && <Badge variant="secondary">Flexible</Badge>}
                  </div>
                  <div className="flex items-center space-x-2">
                    {!schedule.isDefault && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDefaultSchedule(schedule.id)}
                      >
                        Set Default
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeSchedule(schedule.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                  <div>
                    <Label className="text-xs">Standard Hours</Label>
                    <p className="font-medium">{schedule.standardHours} hours</p>
                  </div>
                  <div>
                    <Label className="text-xs">Start Time</Label>
                    <p className="font-medium">{schedule.startTime}</p>
                  </div>
                  <div>
                    <Label className="text-xs">End Time</Label>
                    <p className="font-medium">{schedule.endTime}</p>
                  </div>
                  <div>
                    <Label className="text-xs">Lunch Break</Label>
                    <p className="font-medium">{schedule.lunchBreakDuration} minutes</p>
                  </div>
                </div>

                <div>
                  <Label className="text-xs mb-2 block">Working Days</Label>
                  <div className="flex flex-wrap gap-1">
                    {weekDays.map((day) => (
                      <Button
                        key={day}
                        variant={schedule.workingDays.includes(day) ? "default" : "outline"}
                        size="sm"
                        onClick={() => toggleWorkingDay(schedule.id, day)}
                        className="text-xs"
                      >
                        {day.slice(0, 3)}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Overtime Settings</CardTitle>
          <CardDescription>Configure overtime policies and calculations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="enable-overtime">Enable Overtime Tracking</Label>
            <Switch
              id="enable-overtime"
              checked={overtimeSettings.enableOvertime}
              onCheckedChange={(checked) => setOvertimeSettings({...overtimeSettings, enableOvertime: checked})}
            />
          </div>

          {overtimeSettings.enableOvertime && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="overtime-multiplier">Overtime Rate Multiplier</Label>
                <Input
                  id="overtime-multiplier"
                  type="number"
                  step="0.1"
                  value={overtimeSettings.overtimeMultiplier}
                  onChange={(e) => setOvertimeSettings({...overtimeSettings, overtimeMultiplier: Number(e.target.value)})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max-overtime-day">Max Overtime Per Day (hours)</Label>
                <Input
                  id="max-overtime-day"
                  type="number"
                  value={overtimeSettings.maxOvertimePerDay}
                  onChange={(e) => setOvertimeSettings({...overtimeSettings, maxOvertimePerDay: Number(e.target.value)})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max-overtime-week">Max Overtime Per Week (hours)</Label>
                <Input
                  id="max-overtime-week"
                  type="number"
                  value={overtimeSettings.maxOvertimePerWeek}
                  onChange={(e) => setOvertimeSettings({...overtimeSettings, maxOvertimePerWeek: Number(e.target.value)})}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="require-approval"
                  checked={overtimeSettings.requireApproval}
                  onCheckedChange={(checked) => setOvertimeSettings({...overtimeSettings, requireApproval: checked})}
                />
                <Label htmlFor="require-approval">Require Approval</Label>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Break Settings</CardTitle>
          <CardDescription>Configure break time policies</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="enable-break-tracking">Enable Break Tracking</Label>
            <Switch
              id="enable-break-tracking"
              checked={breakSettings.enableBreakTracking}
              onCheckedChange={(checked) => setBreakSettings({...breakSettings, enableBreakTracking: checked})}
            />
          </div>

          {breakSettings.enableBreakTracking && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="min-break">Minimum Break Duration (minutes)</Label>
                <Input
                  id="min-break"
                  type="number"
                  value={breakSettings.minimumBreakDuration}
                  onChange={(e) => setBreakSettings({...breakSettings, minimumBreakDuration: Number(e.target.value)})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max-break">Maximum Break Duration (minutes)</Label>
                <Input
                  id="max-break"
                  type="number"
                  value={breakSettings.maximumBreakDuration}
                  onChange={(e) => setBreakSettings({...breakSettings, maximumBreakDuration: Number(e.target.value)})}
                />
              </div>
              <div className="flex items-center space-x-2 md:col-span-2">
                <Switch
                  id="auto-deduction"
                  checked={breakSettings.automaticBreakDeduction}
                  onCheckedChange={(checked) => setBreakSettings({...breakSettings, automaticBreakDeduction: checked})}
                />
                <Label htmlFor="auto-deduction">Automatic Break Time Deduction</Label>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} className="flex items-center space-x-2">
          <Save className="w-4 h-4" />
          <span>Save Working Hours Settings</span>
        </Button>
      </div>
    </div>
  );
};
