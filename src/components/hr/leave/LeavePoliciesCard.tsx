
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLeaveManagement } from "@/hooks/useLeaveManagement";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, CheckCircle, Info } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeavePoliciesCardProps {
  user: {
    role: string;
  };
  showAsInfo?: boolean;
}

export const LeavePoliciesCard = ({ user, showAsInfo = false }: LeavePoliciesCardProps) => {
  const canEditSettings = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';
  const { toast } = useToast();
  
  const {
    leavePolicy,
    isLoading,
    isInitialized,
    updateLeavePolicy,
    resetToMalaysianDefaults,
    validateMalaysianCompliance,
    DEFAULT_MALAYSIAN_LEAVE_POLICY
  } = useLeaveManagement();

  const [formData, setFormData] = useState({
    annualLeaveDays: 21,
    sickLeaveDays: 14,
    personalLeaveDays: 5,
    maternityLeaveDays: 90,
    paternityLeaveDays: 7,
    compassionateLeaveDays: 3,
    studyLeaveDays: 10,
    carryOverDays: 5,
    noticePeriod: 7,
    maxConsecutiveDays: 15,
    blackoutDates: ["Dec 24-31", "Jan 1-2"],
    autoApproveThreshold: 3,
    requiresManagerApproval: true,
    requiresHRApproval: false
  });

  const [isEditing, setIsEditing] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (leavePolicy) {
      setFormData({
        annualLeaveDays: leavePolicy.annualLeaveDays || 21,
        sickLeaveDays: leavePolicy.sickLeaveDays || 14,
        personalLeaveDays: leavePolicy.personalLeaveDays || 5,
        maternityLeaveDays: leavePolicy.maternityLeaveDays || 90,
        paternityLeaveDays: leavePolicy.paternityLeaveDays || 7,
        compassionateLeaveDays: leavePolicy.compassionateLeaveDays || 3,
        studyLeaveDays: leavePolicy.studyLeaveDays || 10,
        carryOverDays: leavePolicy.carryOverDays || 5,
        noticePeriod: leavePolicy.noticePeriod || 7,
        maxConsecutiveDays: leavePolicy.maxConsecutiveDays || 15,
        blackoutDates: leavePolicy.blackoutDates || ["Dec 24-31", "Jan 1-2"],
        autoApproveThreshold: leavePolicy.autoApproveThreshold || 3,
        requiresManagerApproval: leavePolicy.requiresManagerApproval !== undefined ? leavePolicy.requiresManagerApproval : true,
        requiresHRApproval: leavePolicy.requiresHRApproval !== undefined ? leavePolicy.requiresHRApproval : false
      });
    }
  }, [leavePolicy]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleBlackoutDateChange = (index: number, value: string) => {
    const newBlackoutDates = [...(formData.blackoutDates || [])];
    newBlackoutDates[index] = value;
    setFormData(prev => ({ ...prev, blackoutDates: newBlackoutDates }));
    setHasChanges(true);
  };

  const addBlackoutDate = () => {
    setFormData(prev => ({ 
      ...prev, 
      blackoutDates: [...(prev.blackoutDates || []), ""] 
    }));
    setHasChanges(true);
  };

  const removeBlackoutDate = (index: number) => {
    const newBlackoutDates = (formData.blackoutDates || []).filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, blackoutDates: newBlackoutDates }));
    setHasChanges(true);
  };

  const handleSaveChanges = async () => {
    try {
      await updateLeavePolicy(formData);
      setIsEditing(false);
      setHasChanges(false);
      toast({
        title: "Success",
        description: "Leave policy updated successfully",
      });
    } catch (error) {
      console.error('Error updating leave policy:', error);
      toast({
        title: "Error",
        description: "Failed to update leave policy",
        variant: "destructive"
      });
    }
  };

  const handleResetToDefaults = async () => {
    try {
      const success = await resetToMalaysianDefaults();
      if (success) {
        setFormData({
          annualLeaveDays: DEFAULT_MALAYSIAN_LEAVE_POLICY.annualLeaveDays,
          sickLeaveDays: DEFAULT_MALAYSIAN_LEAVE_POLICY.sickLeaveDays,
          personalLeaveDays: DEFAULT_MALAYSIAN_LEAVE_POLICY.personalLeaveDays,
          maternityLeaveDays: DEFAULT_MALAYSIAN_LEAVE_POLICY.maternityLeaveDays,
          paternityLeaveDays: DEFAULT_MALAYSIAN_LEAVE_POLICY.paternityLeaveDays,
          compassionateLeaveDays: DEFAULT_MALAYSIAN_LEAVE_POLICY.compassionateLeaveDays,
          studyLeaveDays: DEFAULT_MALAYSIAN_LEAVE_POLICY.studyLeaveDays,
          carryOverDays: DEFAULT_MALAYSIAN_LEAVE_POLICY.carryOverDays,
          noticePeriod: DEFAULT_MALAYSIAN_LEAVE_POLICY.noticePeriod,
          maxConsecutiveDays: DEFAULT_MALAYSIAN_LEAVE_POLICY.maxConsecutiveDays,
          blackoutDates: DEFAULT_MALAYSIAN_LEAVE_POLICY.blackoutDates,
          autoApproveThreshold: DEFAULT_MALAYSIAN_LEAVE_POLICY.autoApproveThreshold,
          requiresManagerApproval: DEFAULT_MALAYSIAN_LEAVE_POLICY.requiresManagerApproval,
          requiresHRApproval: DEFAULT_MALAYSIAN_LEAVE_POLICY.requiresHRApproval
        });
        setHasChanges(false);
        toast({
          title: "Success",
          description: "Reset to Malaysian defaults successfully",
        });
      }
    } catch (error) {
      console.error('Error resetting to defaults:', error);
      toast({
        title: "Error",
        description: "Failed to reset to defaults",
        variant: "destructive"
      });
    }
  };

  const handleCheckCompliance = async () => {
    const compliance = await validateMalaysianCompliance();
    if (compliance) {
      if (compliance.isCompliant) {
        toast({
          title: "Compliance Check",
          description: "Your leave policy is compliant with Malaysian regulations",
        });
      } else {
        toast({
          title: "Compliance Issues Found",
          description: `${compliance.issues.length} issues found. Check the console for details.`,
          variant: "destructive"
        });
        console.log('Compliance Issues:', compliance.issues);
        console.log('Recommendations:', compliance.recommendations);
      }
    }
  };

  if (!isInitialized) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Leave Policies</CardTitle>
          <CardDescription>Configure company-wide leave policies</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <p className="text-gray-600">Leave policies not initialized. Initialize the leave system first.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center justify-between">
          <span>{showAsInfo ? 'Leave Policy Summary' : 'Leave Allocation (Days per Year)'}</span>
          {canEditSettings && !showAsInfo && (
            <div className="flex items-center space-x-2">
              {isEditing ? (
                <>
                  <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={handleSaveChanges}
                    disabled={!hasChanges || isLoading}
                  >
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </>
              ) : (
                <Button size="sm" onClick={() => setIsEditing(true)}>
                  Edit
                </Button>
              )}
            </div>
          )}
        </CardTitle>
        <CardDescription>
          {showAsInfo ? 'Current company leave policy overview' : ''}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {showAsInfo ? (
          // Display-only view for Leave Info tab
          <div className="space-y-6">
            {/* Leave Allocation Summary */}
            <div className="space-y-4">
              <h4 className="font-medium flex items-center text-blue-900">
                <Info className="w-4 h-4 mr-2" />
                Leave Allocation Summary
              </h4>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-blue-600">{formData.annualLeaveDays}</div>
                  <div className="text-sm text-blue-800">Annual Leave Days</div>
                  <div className="text-xs text-blue-600 mt-1">Min: 8 days (Malaysian law)</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-green-600">{formData.sickLeaveDays}</div>
                  <div className="text-sm text-green-800">Sick Leave Days</div>
                  <div className="text-xs text-green-600 mt-1">Min: 14 days (Malaysian law)</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-purple-600">{formData.maternityLeaveDays}</div>
                  <div className="text-sm text-purple-800">Maternity Leave Days</div>
                  <div className="text-xs text-purple-600 mt-1">Min: 60 days (Malaysian law)</div>
                </div>
              </div>
              
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-orange-50 p-4 rounded-lg text-center">
                  <div className="text-xl font-bold text-orange-600">{formData.personalLeaveDays}</div>
                  <div className="text-sm text-orange-800">Personal Leave Days</div>
                </div>
                <div className="bg-indigo-50 p-4 rounded-lg text-center">
                  <div className="text-xl font-bold text-indigo-600">{formData.paternityLeaveDays}</div>
                  <div className="text-sm text-indigo-800">Paternity Leave Days</div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg text-center">
                  <div className="text-xl font-bold text-red-600">{formData.compassionateLeaveDays}</div>
                  <div className="text-sm text-red-800">Compassionate Leave Days</div>
                </div>
              </div>
            </div>

            {/* Policy Settings Summary */}
            <div className="space-y-4">
              <h4 className="font-medium text-blue-900">Policy Settings</h4>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="text-sm text-gray-600">Notice Period</div>
                  <div className="text-lg font-semibold">{formData.noticePeriod} days</div>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="text-sm text-gray-600">Max Consecutive Days</div>
                  <div className="text-lg font-semibold">{formData.maxConsecutiveDays} days</div>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="text-sm text-gray-600">Auto-approve Threshold</div>
                  <div className="text-lg font-semibold">{formData.autoApproveThreshold} days</div>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="text-sm text-gray-600">Carry Over Days</div>
                  <div className="text-lg font-semibold">{formData.carryOverDays} days</div>
                </div>
              </div>
            </div>

            {/* Blackout Dates */}
            {(formData.blackoutDates && formData.blackoutDates.length > 0) && (
              <div className="space-y-3">
                <h4 className="font-medium text-blue-900">Blackout Dates</h4>
                <div className="flex flex-wrap gap-2">
                  {formData.blackoutDates.map((date, index) => (
                    <span key={index} className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm">
                      {date}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Approval Settings */}
            <div className="space-y-3">
              <h4 className="font-medium text-blue-900">Approval Requirements</h4>
              <div className="flex gap-4">
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${formData.requiresManagerApproval ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  <span className="text-sm">Manager Approval</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${formData.requiresHRApproval ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  <span className="text-sm">HR Approval</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          // Editable view for Leave Policy tab
          <div className="space-y-6">
            {/* Leave Allocation */}
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="annualLeaveDays">Annual Leave</Label>
                  <Input
                    id="annualLeaveDays"
                    type="number"
                    value={formData.annualLeaveDays}
                    onChange={(e) => handleInputChange('annualLeaveDays', parseInt(e.target.value) || 0)}
                    disabled={!canEditSettings || !isEditing}
                  />
                  <p className="text-sm text-gray-600 mt-1">Minimum 8 days required by Malaysian law</p>
                </div>

                <div>
                  <Label htmlFor="sickLeaveDays">Sick Leave</Label>
                  <Input
                    id="sickLeaveDays"
                    type="number"
                    value={formData.sickLeaveDays}
                    onChange={(e) => handleInputChange('sickLeaveDays', parseInt(e.target.value) || 0)}
                    disabled={!canEditSettings || !isEditing}
                  />
                  <p className="text-sm text-gray-600 mt-1">Minimum 14 days required by Malaysian law</p>
                </div>

                <div>
                  <Label htmlFor="personalLeaveDays">Personal Leave</Label>
                  <Input
                    id="personalLeaveDays"
                    type="number"
                    value={formData.personalLeaveDays}
                    onChange={(e) => handleInputChange('personalLeaveDays', parseInt(e.target.value) || 0)}
                    disabled={!canEditSettings || !isEditing}
                  />
                  <p className="text-sm text-gray-600 mt-1">Personal time off allowance</p>
                </div>

                <div>
                  <Label htmlFor="maternityLeaveDays">Maternity Leave</Label>
                  <Input
                    id="maternityLeaveDays"
                    type="number"
                    value={formData.maternityLeaveDays}
                    onChange={(e) => handleInputChange('maternityLeaveDays', parseInt(e.target.value) || 0)}
                    disabled={!canEditSettings || !isEditing}
                  />
                  <p className="text-sm text-gray-600 mt-1">Minimum 60 days required by Malaysian law</p>
                </div>

                <div>
                  <Label htmlFor="paternityLeaveDays">Paternity Leave</Label>
                  <Input
                    id="paternityLeaveDays"
                    type="number"
                    value={formData.paternityLeaveDays}
                    onChange={(e) => handleInputChange('paternityLeaveDays', parseInt(e.target.value) || 0)}
                    disabled={!canEditSettings || !isEditing}
                  />
                  <p className="text-sm text-gray-600 mt-1">Leave for new fathers</p>
                </div>

                <div>
                  <Label htmlFor="compassionateLeaveDays">Compassionate Leave</Label>
                  <Input
                    id="compassionateLeaveDays"
                    type="number"
                    value={formData.compassionateLeaveDays}
                    onChange={(e) => handleInputChange('compassionateLeaveDays', parseInt(e.target.value) || 0)}
                    disabled={!canEditSettings || !isEditing}
                  />
                  <p className="text-sm text-gray-600 mt-1">Bereavement leave</p>
                </div>
              </div>
            </div>

            {/* Policy Settings */}
            <div className="space-y-4">
              <h4 className="font-medium">Policy Settings</h4>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="carryOverDays">Annual Leave Carry Over</Label>
                  <Input
                    id="carryOverDays"
                    type="number"
                    value={formData.carryOverDays}
                    onChange={(e) => handleInputChange('carryOverDays', parseInt(e.target.value) || 0)}
                    disabled={!canEditSettings || !isEditing}
                  />
                  <p className="text-sm text-gray-600 mt-1">Maximum days that can be carried to next year</p>
                </div>

                <div>
                  <Label htmlFor="noticePeriod">Default Notice Period</Label>
                  <Input
                    id="noticePeriod"
                    type="number"
                    value={formData.noticePeriod}
                    onChange={(e) => handleInputChange('noticePeriod', parseInt(e.target.value) || 0)}
                    disabled={!canEditSettings || !isEditing}
                  />
                  <p className="text-sm text-gray-600 mt-1">Minimum days notice required</p>
                </div>

                <div>
                  <Label htmlFor="maxConsecutiveDays">Maximum Consecutive Days</Label>
                  <Input
                    id="maxConsecutiveDays"
                    type="number"
                    value={formData.maxConsecutiveDays}
                    onChange={(e) => handleInputChange('maxConsecutiveDays', parseInt(e.target.value) || 0)}
                    disabled={!canEditSettings || !isEditing}
                  />
                  <p className="text-sm text-gray-600 mt-1">Maximum consecutive leave days</p>
                </div>

                <div>
                  <Label htmlFor="autoApproveThreshold">Auto-approve Threshold</Label>
                  <Input
                    id="autoApproveThreshold"
                    type="number"
                    value={formData.autoApproveThreshold}
                    onChange={(e) => handleInputChange('autoApproveThreshold', parseInt(e.target.value) || 0)}
                    disabled={!canEditSettings || !isEditing}
                  />
                  <p className="text-sm text-gray-600 mt-1">Auto-approve requests under X days</p>
                </div>
              </div>
            </div>

            {/* Blackout Dates */}
            <div className="space-y-4">
              <h4 className="font-medium">Blackout Dates</h4>
              <div className="space-y-2">
                {(formData.blackoutDates || []).map((date, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Input
                      value={date}
                      onChange={(e) => handleBlackoutDateChange(index, e.target.value)}
                      placeholder="e.g., Dec 24-31"
                      disabled={!canEditSettings || !isEditing}
                    />
                    {canEditSettings && isEditing && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeBlackoutDate(index)}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
                {canEditSettings && isEditing && (
                  <Button variant="outline" size="sm" onClick={addBlackoutDate}>
                    Add Blackout Date
                  </Button>
                )}
              </div>
              <p className="text-sm text-gray-600">Dates when leave is not allowed</p>
            </div>

            {/* Approval Settings */}
            <div className="space-y-4">
              <h4 className="font-medium">Approval Settings</h4>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="requiresManagerApproval"
                    checked={formData.requiresManagerApproval}
                    onChange={(e) => handleInputChange('requiresManagerApproval', e.target.checked)}
                    disabled={!canEditSettings || !isEditing}
                    className="rounded"
                  />
                  <Label htmlFor="requiresManagerApproval">Requires Manager Approval</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="requiresHRApproval"
                    checked={formData.requiresHRApproval}
                    onChange={(e) => handleInputChange('requiresHRApproval', e.target.checked)}
                    disabled={!canEditSettings || !isEditing}
                    className="rounded"
                  />
                  <Label htmlFor="requiresHRApproval">Requires HR Approval</Label>
                </div>
              </div>
            </div>

            {/* Malaysian Compliance Info */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-start space-x-2">
                <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h5 className="font-medium text-blue-900">Malaysian Compliance</h5>
                  <p className="text-sm text-blue-700">
                    This policy is configured to meet Malaysian Employment Act 1955 requirements. 
                    Annual leave minimum: 8 days, Sick leave minimum: 14 days, Maternity leave minimum: 60 days.
                  </p>
                </div>
              </div>
            </div>

            {canEditSettings && (
              <div className="flex justify-between items-center pt-4 border-t">
                <div className="flex space-x-2">
                  <Button variant="outline" onClick={handleResetToDefaults}>
                    Reset to Malaysian Defaults
                  </Button>
                  <Button variant="outline" onClick={handleCheckCompliance}>
                    Check Compliance
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
