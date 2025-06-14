
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus,
  Edit,
  Trash2,
  Users,
  MapPin
} from "lucide-react";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface AttendanceScheduleProps {
  user: User;
}

interface Schedule {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  workDays: string[];
  location: string;
  department: string;
  employees: number;
  isActive: boolean;
}

export const AttendanceSchedule = ({ user }: AttendanceScheduleProps) => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const { toast } = useToast();

  // Mock schedule data
  const [schedules, setSchedules] = useState<Schedule[]>([
    {
      id: "1",
      name: "Standard Office Hours",
      startTime: "09:00",
      endTime: "17:00",
      workDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      location: "Main Office",
      department: "All Departments",
      employees: 45,
      isActive: true
    },
    {
      id: "2", 
      name: "Flexible Hours",
      startTime: "08:00",
      endTime: "16:00",
      workDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      location: "Main Office",
      department: "Engineering",
      employees: 12,
      isActive: true
    },
    {
      id: "3",
      name: "Weekend Support",
      startTime: "10:00",
      endTime: "18:00", 
      workDays: ["Saturday", "Sunday"],
      location: "Branch Office",
      department: "Customer Support",
      employees: 6,
      isActive: true
    }
  ]);

  const [newSchedule, setNewSchedule] = useState({
    name: "",
    startTime: "",
    endTime: "",
    workDays: [] as string[],
    location: "",
    department: ""
  });

  const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const departments = ["All Departments", "Engineering", "Sales", "Marketing", "Customer Support", "HR"];
  const locations = ["Main Office", "Branch Office", "Remote Work", "Client Site"];

  const handleCreateSchedule = () => {
    if (!newSchedule.name || !newSchedule.startTime || !newSchedule.endTime) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    const schedule: Schedule = {
      id: Date.now().toString(),
      ...newSchedule,
      employees: 0,
      isActive: true
    };

    setSchedules([...schedules, schedule]);
    setNewSchedule({
      name: "",
      startTime: "",
      endTime: "",
      workDays: [],
      location: "",
      department: ""
    });
    setShowCreateForm(false);

    toast({
      title: "Schedule Created",
      description: `Schedule "${schedule.name}" has been created successfully.`
    });
  };

  const handleDeleteSchedule = (id: string) => {
    setSchedules(schedules.filter(s => s.id !== id));
    toast({
      title: "Schedule Deleted",
      description: "Schedule has been deleted successfully."
    });
  };

  const toggleScheduleStatus = (id: string) => {
    setSchedules(schedules.map(s => 
      s.id === id ? { ...s, isActive: !s.isActive } : s
    ));
  };

  const handleWorkDayToggle = (day: string) => {
    const currentDays = editingSchedule ? editingSchedule.workDays : newSchedule.workDays;
    const updatedDays = currentDays.includes(day) 
      ? currentDays.filter(d => d !== day)
      : [...currentDays, day];

    if (editingSchedule) {
      setEditingSchedule({ ...editingSchedule, workDays: updatedDays });
    } else {
      setNewSchedule({ ...newSchedule, workDays: updatedDays });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Schedule Management</h2>
          <p className="text-gray-600 dark:text-gray-400">Create and manage work schedules</p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Schedule
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CalendarIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Calendar</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-md border"
            />
          </CardContent>
        </Card>

        {/* Schedule List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Active Schedules</CardTitle>
            <CardDescription>Manage work schedules for different departments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {schedules.map((schedule) => (
                <div key={schedule.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">{schedule.name}</h3>
                      <Badge variant={schedule.isActive ? "default" : "secondary"}>
                        {schedule.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => setEditingSchedule(schedule)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteSchedule(schedule.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-blue-500" />
                      <span>{schedule.startTime} - {schedule.endTime}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-green-500" />
                      <span>{schedule.location}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-purple-500" />
                      <span>{schedule.employees} employees</span>
                    </div>
                    <div className="text-gray-600 dark:text-gray-400">
                      {schedule.department}
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex flex-wrap gap-1">
                      {schedule.workDays.map((day) => (
                        <Badge key={day} variant="outline" className="text-xs">
                          {day.slice(0, 3)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create/Edit Schedule Form */}
      {(showCreateForm || editingSchedule) && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingSchedule ? "Edit Schedule" : "Create New Schedule"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Schedule Name</Label>
                <Input
                  id="name"
                  value={editingSchedule ? editingSchedule.name : newSchedule.name}
                  onChange={(e) => editingSchedule 
                    ? setEditingSchedule({ ...editingSchedule, name: e.target.value })
                    : setNewSchedule({ ...newSchedule, name: e.target.value })
                  }
                  placeholder="Enter schedule name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select 
                  value={editingSchedule ? editingSchedule.department : newSchedule.department}
                  onValueChange={(value) => editingSchedule
                    ? setEditingSchedule({ ...editingSchedule, department: value })
                    : setNewSchedule({ ...newSchedule, department: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="startTime">Start Time</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={editingSchedule ? editingSchedule.startTime : newSchedule.startTime}
                  onChange={(e) => editingSchedule
                    ? setEditingSchedule({ ...editingSchedule, startTime: e.target.value })
                    : setNewSchedule({ ...newSchedule, startTime: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endTime">End Time</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={editingSchedule ? editingSchedule.endTime : newSchedule.endTime}
                  onChange={(e) => editingSchedule
                    ? setEditingSchedule({ ...editingSchedule, endTime: e.target.value })
                    : setNewSchedule({ ...newSchedule, endTime: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="location">Location</Label>
                <Select 
                  value={editingSchedule ? editingSchedule.location : newSchedule.location}
                  onValueChange={(value) => editingSchedule
                    ? setEditingSchedule({ ...editingSchedule, location: value })
                    : setNewSchedule({ ...newSchedule, location: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((location) => (
                      <SelectItem key={location} value={location}>{location}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label>Work Days</Label>
                <div className="flex flex-wrap gap-2">
                  {weekDays.map((day) => {
                    const isSelected = editingSchedule 
                      ? editingSchedule.workDays.includes(day)
                      : newSchedule.workDays.includes(day);
                    
                    return (
                      <Button
                        key={day}
                        type="button"
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleWorkDayToggle(day)}
                      >
                        {day}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 mt-6">
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowCreateForm(false);
                  setEditingSchedule(null);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleCreateSchedule}>
                {editingSchedule ? "Update Schedule" : "Create Schedule"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
