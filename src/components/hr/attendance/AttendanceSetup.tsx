import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  MapPin, 
  Fingerprint, 
  Clock,
  Settings,
  Coffee,
  AlertCircle,
  Plus,
  Trash2,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Company } from "@/types/company";
import { supabase } from "@/integrations/supabase/client";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface AttendanceSetupProps {
  user: User;
  currentCompany: Company;
  refreshCompanies: () => Promise<void>;
}

interface GeofenceLocation {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radius: number;
  isActive: boolean;
}

interface AttendanceShift {
  id: string;
  company_id: string;
  name: string;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

export const AttendanceSetup = ({ user, currentCompany, refreshCompanies }: AttendanceSetupProps) => {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  
  // Work Hours & Shifts Settings
  const [workStart, setWorkStart] = useState("09:00");
  const [workEnd, setWorkEnd] = useState("18:00");
  const [workingDays, setWorkingDays] = useState(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);

  // Shift management
  const [shifts, setShifts] = useState<AttendanceShift[]>([]);
  const [newShift, setNewShift] = useState({ name: "", start_time: "09:00", end_time: "18:00" });

  // Geofencing settings
  const [geofenceLocations, setGeofenceLocations] = useState<GeofenceLocation[]>([]);

  const [newLocation, setNewLocation] = useState({
    name: "",
    address: "",
    latitude: "",
    longitude: "",
    radius: "50"
  });

  // Attendance settings
  const [attendanceSettings, setAttendanceSettings] = useState({
    biometricEnabled: true,
    autoClockOutEnabled: true,
    autoClockOutHours: "12",
    multipleClockInEnabled: true,
    breakTimeTracking: true,
    maxBreakDuration: "60",
    locationApprovalRequired: false,
    graceTimeMinutes: "15",
    lateNotificationEnabled: true,
    geofencingEnabled: true
  });

  useEffect(() => {
    if (currentCompany?.settings) {
      if (currentCompany.settings.attendance_settings) {
        setAttendanceSettings(prev => ({ ...prev, ...currentCompany.settings.attendance_settings }));
      }
      if (currentCompany.settings.geofence_locations) {
        setGeofenceLocations(currentCompany.settings.geofence_locations);
      }
    }
  }, [currentCompany]);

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

  const handleLocationAdd = () => {
    if (!newLocation.name || !newLocation.address || !newLocation.latitude || !newLocation.longitude) {
      toast({
        title: "Validation Error",
        description: "Please fill in all location fields.",
        variant: "destructive"
      });
      return;
    }

    const location: GeofenceLocation = {
      id: Date.now().toString(),
      name: newLocation.name,
      address: newLocation.address,
      latitude: parseFloat(newLocation.latitude),
      longitude: parseFloat(newLocation.longitude),
      radius: parseInt(newLocation.radius),
      isActive: true
    };

    setGeofenceLocations([...geofenceLocations, location]);
    setNewLocation({
      name: "",
      address: "",
      latitude: "",
      longitude: "",
      radius: "50"
    });

    toast({
      title: "Location Added",
      description: `Geofence location "${location.name}" has been added successfully.`
    });
  };

  const handleLocationDelete = (id: string) => {
    setGeofenceLocations(geofenceLocations.filter(loc => loc.id !== id));
    toast({
      title: "Location Deleted",
      description: "Geofence location has been deleted successfully."
    });
  };

  const toggleLocationStatus = (id: string) => {
    setGeofenceLocations(geofenceLocations.map(loc => 
      loc.id === id ? { ...loc, isActive: !loc.isActive } : loc
    ));
  };

  const handleSettingChange = (key: string, value: boolean | string) => {
    setAttendanceSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const saveSettings = async () => {
    setIsSaving(true);
    if (!currentCompany) {
      toast({
        title: "Error",
        description: "No company selected.",
        variant: "destructive",
      });
      setIsSaving(false);
      return;
    }

    const newCompanySettings = {
      ...currentCompany.settings,
      attendance_settings: attendanceSettings,
      geofence_locations: geofenceLocations,
    };

    const { error } = await supabase
      .from("companies")
      .update({ settings: newCompanySettings })
      .eq("id", currentCompany.id);

    setIsSaving(false);

    if (error) {
      toast({
        title: "Error Saving Settings",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Settings Saved",
        description: "Attendance settings have been saved successfully.",
      });
      await refreshCompanies();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Attendance Setup</h2>
        <p className="text-gray-600 dark:text-gray-400">Configure attendance tracking and security settings</p>
      </div>

      <Tabs defaultValue="work-hours" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          <TabsTrigger value="work-hours">Work Hours</TabsTrigger>
          <TabsTrigger value="geofencing">Geofencing</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="clocking">Clocking</TabsTrigger>
          <TabsTrigger value="breaks">Breaks</TabsTrigger>
        </TabsList>
        <TabsContent value="work-hours">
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
                <Input id="work-start-time" type="time" defaultValue={workStart} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="work-end-time">Standard Work End Time</Label>
                <Input id="work-end-time" type="time" defaultValue={workEnd} />
              </div>
              <div className="space-y-2">
                <Label>Working Days</Label>
                <div className="flex flex-wrap gap-2">
                  {workingDays.map(day => (
                    <Button key={day} variant={['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(day) ? "default" : "outline"}>{day}</Button>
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
        </TabsContent>
        <TabsContent value="geofencing">
          <Card className="mt-4 hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-green-600 dark:text-green-400" />
                <span>Geofencing Setup</span>
              </CardTitle>
              <CardDescription>Manage allowed locations for clock-in/out</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="geofencing">Enable Geofencing</Label>
                <Switch 
                  id="geofencing"
                  checked={attendanceSettings.geofencingEnabled}
                  onCheckedChange={(checked) => handleSettingChange('geofencingEnabled', checked)}
                />
              </div>

              {attendanceSettings.geofencingEnabled && (
                <>
                  <div className="space-y-3">
                    {geofenceLocations.map((location) => (
                      <div key={location.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-gray-900 dark:text-gray-100">{location.name}</h4>
                          <div className="flex items-center space-x-2">
                            <Switch 
                              checked={location.isActive}
                              onCheckedChange={() => toggleLocationStatus(location.id)}
                            />
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleLocationDelete(location.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{location.address}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-500">
                          Radius: {location.radius}m | {location.latitude}, {location.longitude}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 pt-4 border-t">
                    <Label>Add New Location</Label>
                    <Input
                      placeholder="Location name"
                      value={newLocation.name}
                      onChange={(e) => setNewLocation({...newLocation, name: e.target.value})}
                    />
                    <Input
                      placeholder="Address"
                      value={newLocation.address}
                      onChange={(e) => setNewLocation({...newLocation, address: e.target.value})}
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <Input
                        placeholder="Latitude"
                        value={newLocation.latitude}
                        onChange={(e) => setNewLocation({...newLocation, latitude: e.target.value})}
                      />
                      <Input
                        placeholder="Longitude"
                        value={newLocation.longitude}
                        onChange={(e) => setNewLocation({...newLocation, longitude: e.target.value})}
                      />
                      <Input
                        placeholder="Radius (m)"
                        value={newLocation.radius}
                        onChange={(e) => setNewLocation({...newLocation, radius: e.target.value})}
                      />
                    </div>
                    <Button onClick={handleLocationAdd} className="w-full">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Location
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="security">
          <Card className="mt-4 hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Fingerprint className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>Security Settings</span>
              </CardTitle>
              <CardDescription>Configure authentication and security features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="biometric">Biometric Authentication</Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Require fingerprint for clock-in/out</p>
                </div>
                <Switch 
                  id="biometric"
                  checked={attendanceSettings.biometricEnabled}
                  onCheckedChange={(checked) => handleSettingChange('biometricEnabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="locationApproval">Location Approval Required</Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Require approval for non-standard locations</p>
                </div>
                <Switch 
                  id="locationApproval"
                  checked={attendanceSettings.locationApprovalRequired}
                  onCheckedChange={(checked) => handleSettingChange('locationApprovalRequired', checked)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="graceTime">Grace Time (minutes)</Label>
                <Input
                  id="graceTime"
                  type="number"
                  value={attendanceSettings.graceTimeMinutes}
                  onChange={(e) => handleSettingChange('graceTimeMinutes', e.target.value)}
                  placeholder="15"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="lateNotification">Late Arrival Notifications</Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Send alerts for late arrivals</p>
                </div>
                <Switch 
                  id="lateNotification"
                  checked={attendanceSettings.lateNotificationEnabled}
                  onCheckedChange={(checked) => handleSettingChange('lateNotificationEnabled', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="clocking">
          <Card className="mt-4 hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <span>Clock In/Out Settings</span>
              </CardTitle>
              <CardDescription>Configure clock-in and clock-out behavior</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="autoClockOut">Automatic Clock Out</Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Auto clock out after specified hours</p>
                </div>
                <Switch 
                  id="autoClockOut"
                  checked={attendanceSettings.autoClockOutEnabled}
                  onCheckedChange={(checked) => handleSettingChange('autoClockOutEnabled', checked)}
                />
              </div>

              {attendanceSettings.autoClockOutEnabled && (
                <div className="space-y-2">
                  <Label htmlFor="autoClockOutHours">Auto Clock Out After (hours)</Label>
                  <Input
                    id="autoClockOutHours"
                    type="number"
                    value={attendanceSettings.autoClockOutHours}
                    onChange={(e) => handleSettingChange('autoClockOutHours', e.target.value)}
                    placeholder="12"
                  />
                </div>
              )}

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="multipleClockIn">Multiple Clock-ins</Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Allow activity changes with new clock-ins</p>
                </div>
                <Switch 
                  id="multipleClockIn"
                  checked={attendanceSettings.multipleClockInEnabled}
                  onCheckedChange={(checked) => handleSettingChange('multipleClockInEnabled', checked)}
                />
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-950 p-3 rounded-lg">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">Note</p>
                    <p className="text-xs text-yellow-700 dark:text-yellow-300">
                      Work hours are calculated from first clock-in to final clock-out
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="breaks">
          <Card className="mt-4 hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Coffee className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                <span>Break Time Settings</span>
              </CardTitle>
              <CardDescription>Configure break time tracking and limits</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="breakTracking">Break Time Tracking</Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Track employee break duration</p>
                </div>
                <Switch 
                  id="breakTracking"
                  checked={attendanceSettings.breakTimeTracking}
                  onCheckedChange={(checked) => handleSettingChange('breakTimeTracking', checked)}
                />
              </div>

              {attendanceSettings.breakTimeTracking && (
                <div className="space-y-2">
                  <Label htmlFor="maxBreakDuration">Maximum Break Duration (minutes)</Label>
                  <Input
                    id="maxBreakDuration"
                    type="number"
                    value={attendanceSettings.maxBreakDuration}
                    onChange={(e) => handleSettingChange('maxBreakDuration', e.target.value)}
                    placeholder="60"
                  />
                </div>
              )}

              <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Break Policy</p>
                    <p className="text-xs text-blue-700 dark:text-blue-300">
                      Break time is excluded from total work hours calculation
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Settings */}
      <div className="flex justify-end mt-6">
        <Button onClick={saveSettings} className="bg-green-600 hover:bg-green-700" disabled={isSaving}>
          {isSaving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Settings className="w-4 h-4 mr-2" />
          )}
          {isSaving ? 'Saving...' : 'Save All Settings'}
        </Button>
      </div>
    </div>
  );
};
