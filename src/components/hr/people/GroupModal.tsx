import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useCompanyData } from "@/hooks/useCompanyData";
import { supabase } from "@/integrations/supabase/client";
import { Search, Plus, X, Users, Settings, Clock, Calendar, DollarSign, Repeat } from "lucide-react";
import type { Employee } from "@/types/employee";

interface Group {
  id?: string;
  name: string;
  description: string;
  category: string;
  members: string[];
  policies: {
    leave: PolicyConfig;
    attendance: PolicyConfig;
    workingHours: PolicyConfig;
    payroll: PolicyConfig;
  };
  assignedShiftId?: string;
}

interface PolicyConfig {
  inheritance: 'global' | 'custom' | 'override';
  customPolicyId?: string;
  overrideValue?: any;
}

interface GroupModalProps {
  group?: Group | null;
  employees: Employee[];
  onSave: (group: Group) => void;
  onClose: () => void;
}

const GROUP_CATEGORIES = [
  'Department',
  'Role-based',
  'Location-based',
  'Custom'
];

const POLICY_TYPES = [
  { key: 'leave', label: 'Leave Policy', icon: Calendar, description: 'Annual leave, sick leave, and other time-off policies' },
  { key: 'attendance', label: 'Attendance Policy', icon: Clock, description: 'Working hours, late policies, and attendance tracking' },
  { key: 'workingHours', label: 'Working Hours', icon: Clock, description: 'Daily and weekly working hour requirements' },
  { key: 'payroll', label: 'Payroll Policy', icon: DollarSign, description: 'Salary structure, allowances, and deductions' }
];

interface WorkShift {
  id: string;
  name: string;
  shift_type: string;
  start_time: string;
  end_time: string;
  hours_per_week: number;
  color: string;
  is_active: boolean;
}

export const GroupModal = ({ group, employees, onSave, onClose }: GroupModalProps) => {
  const [formData, setFormData] = useState<Group>({
    name: '',
    description: '',
    category: 'Department',
    members: [],
    policies: {
      leave: { inheritance: 'global' },
      attendance: { inheritance: 'global' },
      workingHours: { inheritance: 'global' },
      payroll: { inheritance: 'global' }
    },
    assignedShiftId: undefined,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [availableShifts, setAvailableShifts] = useState<WorkShift[]>([]);
  const { currentCompany } = useCompanyData();

  useEffect(() => {
    if (group) {
      setFormData(group);
    }
  }, [group]);

  useEffect(() => {
    if (currentCompany) {
      fetchAvailableShifts();
    }
  }, [currentCompany]);

  const fetchAvailableShifts = async () => {
    if (!currentCompany) return;
    try {
      const { data, error } = await supabase
        .from('work_shifts')
        .select('*')
        .eq('company_id', currentCompany.id)
        .eq('is_active', true)
        .order('name');
      
      if (error) throw error;
      setAvailableShifts(data || []);
    } catch (error) {
      console.error('Error fetching shifts:', error);
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      alert('Please enter a group name');
      return;
    }

    setIsSaving(true);
    try {
      await onSave(formData);
    } finally {
      setIsSaving(false);
    }
  };

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const updatePolicy = (policyType: string, config: Partial<PolicyConfig>) => {
    setFormData(prev => ({
      ...prev,
      policies: {
        ...prev.policies,
        [policyType]: {
          ...prev.policies[policyType as keyof typeof prev.policies],
          ...config
        }
      }
    }));
  };

  const toggleMember = (employeeId: string) => {
    setFormData(prev => ({
      ...prev,
      members: prev.members.includes(employeeId)
        ? prev.members.filter(id => id !== employeeId)
        : [...prev.members, employeeId]
    }));
  };

  const filteredEmployees = employees.filter(employee =>
    employee.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedEmployees = employees.filter(emp => formData.members.includes(emp.id));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {group ? 'Edit Group' : 'Create New Group'}
            </h2>
            <p className="text-gray-600">
              {group ? `Editing: ${group.name}` : 'Configure group settings and policies'}
            </p>
          </div>
          <Button variant="outline" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="members">Members</TabsTrigger>
              <TabsTrigger value="policies">Policies</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>

            {/* Basic Information Tab */}
            <TabsContent value="basic" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="groupName">Group Name *</Label>
                      <Input
                        id="groupName"
                        value={formData.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        placeholder="Enter group name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={formData.category}
                        onValueChange={(value) => updateField('category', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {GROUP_CATEGORIES.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => updateField('description', e.target.value)}
                      placeholder="Describe the purpose of this group"
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Members Tab */}
            <TabsContent value="members" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Group Members</CardTitle>
                  <p className="text-sm text-gray-600">
                    Select employees to add to this group
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search employees by name, email, or department..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  {/* Selected Members */}
                  {selectedEmployees.length > 0 && (
                    <div>
                      <Label className="text-sm font-medium">Selected Members ({selectedEmployees.length})</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {selectedEmployees.map((employee) => (
                          <Badge key={employee.id} variant="secondary" className="flex items-center gap-1">
                            {employee.full_name}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-4 w-4 p-0 hover:bg-transparent"
                              onClick={() => toggleMember(employee.id)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Employee List */}
                  <div className="border rounded-lg max-h-64 overflow-y-auto">
                    <div className="p-4">
                      {filteredEmployees.length === 0 ? (
                        <div className="text-center py-4 text-gray-500">
                          No employees found
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {filteredEmployees.map((employee) => (
                            <div
                              key={employee.id}
                              className="flex items-center space-x-3 p-2 rounded hover:bg-gray-50"
                            >
                              <Checkbox
                                checked={formData.members.includes(employee.id)}
                                onCheckedChange={() => toggleMember(employee.id)}
                              />
                              <div className="flex-1">
                                <div className="font-medium">{employee.full_name}</div>
                                <div className="text-sm text-gray-500">
                                  {employee.email} • {employee.department || 'No department'}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Policies Tab */}
            <TabsContent value="policies" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Policy Configuration</CardTitle>
                  <p className="text-sm text-gray-600">
                    Configure how this group handles different policies. Groups can follow company global policies, use custom policies, or override global policies.
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {POLICY_TYPES.map((policy) => {
                    const Icon = policy.icon;
                    const currentPolicy = formData.policies[policy.key as keyof typeof formData.policies];
                    
                    return (
                      <div key={policy.key} className="border rounded-lg p-4">
                        <div className="flex items-start gap-3">
                          <Icon className="h-5 w-5 text-blue-600 mt-1" />
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{policy.label}</h4>
                            <p className="text-sm text-gray-600 mb-3">{policy.description}</p>
                            
                            {/* Policy Inheritance Options */}
                            <div className="space-y-3">
                              <div className="flex items-center space-x-2">
                                <input
                                  type="radio"
                                  id={`${policy.key}-global`}
                                  name={policy.key}
                                  value="global"
                                  checked={currentPolicy.inheritance === 'global'}
                                  onChange={() => updatePolicy(policy.key, { inheritance: 'global' })}
                                  className="text-blue-600"
                                />
                                <Label htmlFor={`${policy.key}-global`} className="text-sm">
                                  Follow Company Global Policy
                                </Label>
                              </div>
                              
                              <div className="flex items-center space-x-2">
                                <input
                                  type="radio"
                                  id={`${policy.key}-custom`}
                                  name={policy.key}
                                  value="custom"
                                  checked={currentPolicy.inheritance === 'custom'}
                                  onChange={() => updatePolicy(policy.key, { inheritance: 'custom' })}
                                  className="text-blue-600"
                                />
                                <Label htmlFor={`${policy.key}-custom`} className="text-sm">
                                  Use Custom Policy
                                </Label>
                              </div>
                              
                              <div className="flex items-center space-x-2">
                                <input
                                  type="radio"
                                  id={`${policy.key}-override`}
                                  name={policy.key}
                                  value="override"
                                  checked={currentPolicy.inheritance === 'override'}
                                  onChange={() => updatePolicy(policy.key, { inheritance: 'override' })}
                                  className="text-blue-600"
                                />
                                <Label htmlFor={`${policy.key}-override`} className="text-sm">
                                  Override Global Policy
                                </Label>
                              </div>
                            </div>

                            {/* Additional Configuration based on selection */}
                            {currentPolicy.inheritance === 'custom' && (
                              <div className="mt-3 p-3 bg-blue-50 rounded border">
                                <Label className="text-sm font-medium">Select Custom Policy</Label>
                                <Select
                                  value={currentPolicy.customPolicyId || ''}
                                  onValueChange={(value) => updatePolicy(policy.key, { customPolicyId: value })}
                                >
                                  <SelectTrigger className="mt-2">
                                    <SelectValue placeholder="Choose a custom policy" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="policy1">Custom Leave Policy A</SelectItem>
                                    <SelectItem value="policy2">Custom Leave Policy B</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            )}

                            {currentPolicy.inheritance === 'override' && (
                              <div className="mt-3 p-3 bg-orange-50 rounded border">
                                <Label className="text-sm font-medium">Override Global Policy</Label>
                                <div className="mt-2 text-sm text-gray-600">
                                  <p>Base: Company Global Policy</p>
                                  <p>Override: [Configure specific overrides here]</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Work Shift Assignment - Added to Policies Tab */}
                  <div className="border-t pt-6 mt-6">
                    <div className="flex items-center space-x-2 mb-3">
                      <Repeat className="w-5 h-5 text-blue-600" />
                      <Label className="text-base font-semibold">Work Shift Assignment</Label>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">
                      Assign a work shift to all members of this group. Shifts determine working hours and days.
                    </p>
                    
                    <div className="space-y-3">
                      <Label htmlFor="shift">Assigned Shift</Label>
                      <Select
                        value={formData.assignedShiftId || 'none'}
                        onValueChange={(value) => setFormData({ ...formData, assignedShiftId: value === 'none' ? undefined : value })}
                      >
                        <SelectTrigger id="shift">
                          <SelectValue placeholder="No shift assigned" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No Shift (Use default)</SelectItem>
                          {availableShifts.map(shift => (
                            <SelectItem key={shift.id} value={shift.id}>
                              <div className="flex items-center space-x-2">
                                <div 
                                  className="w-3 h-3 rounded" 
                                  style={{ backgroundColor: shift.color }}
                                ></div>
                                <span>{shift.name}</span>
                                <span className="text-gray-500 text-xs">
                                  ({shift.start_time.substring(0,5)}-{shift.end_time.substring(0,5)}, {shift.hours_per_week}h/week)
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      {formData.assignedShiftId && availableShifts.find(s => s.id === formData.assignedShiftId) && (
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                          {(() => {
                            const selectedShift = availableShifts.find(s => s.id === formData.assignedShiftId);
                            return selectedShift ? (
                              <div className="space-y-1 text-sm">
                                <p className="font-medium text-blue-900 dark:text-blue-100">
                                  {selectedShift.name}
                                </p>
                                <p className="text-blue-700 dark:text-blue-300">
                                  Hours: {selectedShift.start_time.substring(0,5)} - {selectedShift.end_time.substring(0,5)}
                                </p>
                                <p className="text-blue-700 dark:text-blue-300">
                                  Weekly Hours: {selectedShift.hours_per_week}h
                                </p>
                                <p className="text-blue-700 dark:text-blue-300">
                                  Type: {selectedShift.shift_type}
                                </p>
                              </div>
                            ) : null;
                          })()}
                        </div>
                      )}
                      
                      {availableShifts.length === 0 && (
                        <p className="text-sm text-gray-500 italic">
                          No shifts available. Create shifts in Company Settings → Shifts first.
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Group Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Auto-assign New Employees</Label>
                      <p className="text-sm text-gray-600">
                        Automatically add new employees to this group based on criteria
                      </p>
                    </div>
                    <Switch />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Group Notifications</Label>
                      <p className="text-sm text-gray-600">
                        Send notifications to group members about policy changes
                      </p>
                    </div>
                    <Switch />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : (group ? 'Update Group' : 'Create Group')}
          </Button>
        </div>
      </div>
    </div>
  );
};
