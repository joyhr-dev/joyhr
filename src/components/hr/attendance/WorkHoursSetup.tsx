
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Clock, Plus, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Company } from "@/types/company";
import { supabase } from "@/integrations/supabase/client";

interface AttendanceShift {
  id: string;
  company_id: string;
  name: string;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

interface WorkHoursSetupProps {
  currentCompany: Company;
}

export const WorkHoursSetup = ({ currentCompany }: WorkHoursSetupProps) => {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  
  const [workStart, setWorkStart] = useState("09:00");
  const [workEnd, setWorkEnd] = useState("18:00");
  const [workingDays, setWorkingDays] = useState(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);

  const [shifts, setShifts] = useState<AttendanceShift[]>([]);
  const [newShift, setNewShift] = useState({ name: "", start_time: "09:00", end_time: "18:00" });

  useEffect(() => {
    const fetchShifts = async () => {
      if (!currentCompany) return;
      const { data, error } = await supabase
        .from('attendance_shifts')
        .select('*')
        .eq('company_id', currentCompany.id)
        .order('created_at');

      if (error) {
        toast({ title: "Error fetching shifts", description: error.message, variant: "destructive" });
      } else if (data) {
        setShifts(data.map(d => ({
          ...d,
          start_time: d.start_time.substring(0, 5),
          end_time: d.end_time.substring(0, 5)
        })));
      }
    };
    fetchShifts();
  }, [currentCompany, toast]);

  const handleShiftAdd = async () => {
    if (!currentCompany) return;
    if (!newShift.name || !newShift.start_time || !newShift.end_time) {
        toast({ title: "Validation Error", description: "Please fill all shift fields.", variant: "destructive" });
        return;
    }

    setIsSaving(true);
    const { data, error } = await supabase
        .from('attendance_shifts')
        .insert({
            ...newShift,
            company_id: currentCompany.id,
        })
        .select()
        .single();
    setIsSaving(false);

    if (error) {
        toast({ title: "Error adding shift", description: error.message, variant: "destructive" });
    } else if (data) {
        const addedShift: AttendanceShift = {
            ...data,
            start_time: data.start_time.substring(0, 5),
            end_time: data.end_time.substring(0, 5),
        };
        setShifts([...shifts, addedShift]);
        setNewShift({ name: "", start_time: "09:00", end_time: "18:00" });
        toast({ title: "Shift Added", description: `Shift "${data.name}" has been added.` });
    }
  };

  const handleShiftDelete = async (id: string) => {
      setIsSaving(true);
      const { error } = await supabase.from('attendance_shifts').delete().eq('id', id);
      setIsSaving(false);

      if (error) {
          toast({ title: "Error deleting shift", description: error.message, variant: "destructive" });
      } else {
          setShifts(shifts.filter(s => s.id !== id));
          toast({ title: "Shift Deleted", description: "The shift has been deleted." });
      }
  };

  const toggleShiftStatus = async (id: string) => {
      const shiftToUpdate = shifts.find(s => s.id === id);
      if (!shiftToUpdate) return;

      const newStatus = !shiftToUpdate.is_active;

      const { data, error } = await supabase
          .from('attendance_shifts')
          .update({ is_active: newStatus })
          .eq('id', id)
          .select()
          .single();
      
      if (error) {
          toast({ title: "Error updating shift", description: error.message, variant: "destructive" });
      } else if (data) {
        const updatedShift: AttendanceShift = {
          ...data,
          start_time: data.start_time.substring(0, 5),
          end_time: data.end_time.substring(0, 5),
        };
        setShifts(shifts.map(s => s.id === id ? updatedShift : s));
      }
  };

  return (
    <Card className="mt-4 hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Clock className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          <span>Work Hours & Shifts</span>
        </CardTitle>
        <CardDescription>Define standard work schedules and shifts for the company</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="work-start-time">Standard Work Start Time</Label>
          <Input id="work-start-time" type="time" value={workStart} onChange={(e) => setWorkStart(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="work-end-time">Standard Work End Time</Label>
          <Input id="work-end-time" type="time" value={workEnd} onChange={(e) => setWorkEnd(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Working Days</Label>
          <div className="flex flex-wrap gap-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => (
              <Button 
                key={day} 
                variant={workingDays.includes(day) ? "default" : "outline"}
                onClick={() => {
                  const newWorkingDays = workingDays.includes(day)
                    ? workingDays.filter(d => d !== day)
                    : [...workingDays, day];
                  setWorkingDays(newWorkingDays);
                }}
              >
                {day}
              </Button>
            ))}
          </div>
        </div>
        <div className="pt-4 border-t">
          <Label className="text-base font-semibold">Shift Management</Label>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Create and manage work shifts for your employees.
          </p>
          
          <div className="space-y-3">
            {shifts.map((shift) => (
              <div key={shift.id} className="p-3 border rounded-lg bg-gray-50 dark:bg-gray-800/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                     <Switch
                      checked={shift.is_active}
                      onCheckedChange={() => toggleShiftStatus(shift.id)}
                    />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">{shift.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {shift.start_time} - {shift.end_time}
                      </p>
                    </div>
                  </div>

                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleShiftDelete(shift.id)}
                    className="text-gray-500 hover:text-red-600 dark:hover:text-red-500"
                    disabled={isSaving}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
            {shifts.length === 0 && <p className="text-sm text-center text-gray-500 py-4">No shifts created yet.</p>}
          </div>

          <div className="space-y-3 pt-4 mt-4 border-t">
            <Label>Add New Shift</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                placeholder="Shift name (e.g., Morning Shift)"
                value={newShift.name}
                onChange={(e) => setNewShift({...newShift, name: e.target.value})}
                className="sm:col-span-3"
              />
              <div>
                <Label htmlFor="shift-start" className="text-xs text-gray-500">Start Time</Label>
                <Input
                  id="shift-start"
                  type="time"
                  value={newShift.start_time}
                  onChange={(e) => setNewShift({...newShift, start_time: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="shift-end" className="text-xs text-gray-500">End Time</Label>
                <Input
                  id="shift-end"
                  type="time"
                  value={newShift.end_time}
                  onChange={(e) => setNewShift({...newShift, end_time: e.target.value})}
                />
              </div>
            </div>
            <Button onClick={handleShiftAdd} className="w-full" disabled={isSaving}>
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              Add Shift
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
