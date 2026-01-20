import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LeaveType, ServiceProgressionRule } from "@/types/leave";
import { Trash2, Save, X } from "lucide-react";
import { useCompanyData } from "@/hooks/useCompanyData";

interface LeaveTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leaveType: LeaveType | null;
  onSave: (leaveTypeData: Omit<LeaveType, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

const LEAVE_CATEGORIES = [
  { value: 'annual', label: 'Annual Leave' },
  { value: 'sick', label: 'Sick Leave' },
  { value: 'personal', label: 'Personal Leave' },
  { value: 'maternity', label: 'Maternity Leave' },
  { value: 'paternity', label: 'Paternity Leave' },
  { value: 'compassionate', label: 'Compassionate Leave' },
  { value: 'study', label: 'Study Leave' },
  { value: 'other', label: 'Other' }
];

const COLORS = [
  { value: '#3b82f6', label: 'Blue' },
  { value: '#ef4444', label: 'Red' },
  { value: '#f59e0b', label: 'Orange' },
  { value: '#8b5cf6', label: 'Purple' },
  { value: '#06b6d4', label: 'Cyan' },
  { value: '#6b7280', label: 'Gray' },
  { value: '#10b981', label: 'Green' },
  { value: '#f97316', label: 'Orange' },
  { value: '#ec4899', label: 'Pink' },
  { value: '#84cc16', label: 'Lime' }
];

export const LeaveTypeDialog = ({ 
  open, 
  onOpenChange, 
  leaveType, 
  onSave, 
  onDelete 
}: LeaveTypeDialogProps) => {
  const { currentCompany } = useCompanyData();
  const [formData, setFormData] = useState<Omit<LeaveType, 'id' | 'created_at' | 'updated_at'>>({
    name: '',
    description: '',
    defaultDays: 0,
    isActive: true,
    isStatutory: false,
    category: 'annual',
    color: '#3b82f6',
    requiresApproval: true,
    autoApproveDays: 0,
    noticePeriod: 0,
    maxConsecutiveDays: 0,
    canCarryOver: false,
    maxCarryOverDays: 0,
    
    // Enhanced fields
    effectiveFrom: new Date().toISOString().split('T')[0],
    allowManualOverride: true,
    baseEntitlement: 14,
    maxEntitlement: 30,
    serviceProgression: [
      { id: '1', yearsOfService: 0, entitlementDays: 14, additionalBenefits: [], notes: 'New employee entitlement', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    ],
    yearlyResetType: 'full_reset',
    resetDate: '01-01',
    isActiveDuringProbation: false,
    
    companyId: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (leaveType) {
      setFormData({
        name: leaveType.name,
        description: leaveType.description,
        defaultDays: leaveType.defaultDays,
        isActive: leaveType.isActive,
        isStatutory: leaveType.isStatutory,
        category: leaveType.category,
        color: leaveType.color,
        requiresApproval: leaveType.requiresApproval,
        autoApproveDays: leaveType.autoApproveDays || 0,
        noticePeriod: leaveType.noticePeriod,
        maxConsecutiveDays: leaveType.maxConsecutiveDays || 0,
        canCarryOver: leaveType.canCarryOver,
        maxCarryOverDays: leaveType.maxCarryOverDays || 0,
        
        // Enhanced fields
        effectiveFrom: leaveType.effectiveFrom,
        allowManualOverride: leaveType.allowManualOverride,
        baseEntitlement: leaveType.baseEntitlement,
        maxEntitlement: leaveType.maxEntitlement,
        serviceProgression: leaveType.serviceProgression,
        yearlyResetType: leaveType.yearlyResetType,
        resetDate: leaveType.resetDate,
        isActiveDuringProbation: leaveType.isActiveDuringProbation,
        
        companyId: leaveType.companyId
      });
    } else {
      // Reset form for new leave type
      setFormData({
        name: '',
        description: '',
        defaultDays: 0,
        isActive: true,
        isStatutory: false,
        category: 'annual',
        color: '#3b82f6',
        requiresApproval: true,
        autoApproveDays: 0,
        noticePeriod: 0,
        maxConsecutiveDays: 0,
        canCarryOver: false,
        maxCarryOverDays: 0,
        
        // Enhanced fields
        effectiveFrom: new Date().toISOString().split('T')[0],
        allowManualOverride: true,
        baseEntitlement: 14,
        maxEntitlement: 30,
        serviceProgression: [
          { id: '1', yearsOfService: 0, entitlementDays: 14, additionalBenefits: [], notes: 'New employee entitlement', isActive: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
        ],
        yearlyResetType: 'full_reset',
        resetDate: '01-01',
        isActiveDuringProbation: false,
        
        companyId: currentCompany?.id || ''
      });
    }
  }, [leaveType, currentCompany?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Ensure companyId is set for new leave types
      const dataToSave = {
        ...formData,
        companyId: formData.companyId || currentCompany?.id || ''
      };
      
      await onSave(dataToSave);
      onOpenChange(false);
    } catch (error) {
      // Silent error handling
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!leaveType || !onDelete) return;
    
    if (confirm('Are you sure you want to delete this leave type? This action cannot be undone.')) {
      try {
        await onDelete(leaveType.id);
        onOpenChange(false);
      } catch (error) {
        // Silent error handling
      }
    }
  };

  const handleInputChange = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {leaveType ? 'Edit Leave Type' : 'Create New Leave Type'}
          </DialogTitle>
          <DialogDescription>
            {leaveType 
              ? 'Modify the leave type settings below.' 
              : 'Configure a new leave type for your company.'
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Leave Type Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="e.g., Annual Leave"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEAVE_CATEGORIES.map(category => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Brief description of this leave type"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="defaultDays">Default Days *</Label>
              <Input
                id="defaultDays"
                type="number"
                min="0"
                value={formData.defaultDays}
                onChange={(e) => handleInputChange('defaultDays', parseInt(e.target.value) || 0)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="noticePeriod">Notice Period (Days)</Label>
              <Input
                id="noticePeriod"
                type="number"
                min="0"
                value={formData.noticePeriod}
                onChange={(e) => handleInputChange('noticePeriod', parseInt(e.target.value) || 0)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxConsecutiveDays">Max Consecutive Days</Label>
              <Input
                id="maxConsecutiveDays"
                type="number"
                min="0"
                value={formData.maxConsecutiveDays}
                onChange={(e) => handleInputChange('maxConsecutiveDays', parseInt(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="autoApproveDays">Auto-approve if under (Days)</Label>
              <Input
                id="autoApproveDays"
                type="number"
                min="0"
                value={formData.autoApproveDays}
                onChange={(e) => handleInputChange('autoApproveDays', parseInt(e.target.value) || 0)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxCarryOverDays">Max Carry-over Days</Label>
              <Input
                id="maxCarryOverDays"
                type="number"
                min="0"
                value={formData.maxCarryOverDays}
                onChange={(e) => handleInputChange('maxCarryOverDays', parseInt(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="color">Color</Label>
            <Select value={formData.color} onValueChange={(value) => handleInputChange('color', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COLORS.map(color => (
                  <SelectItem key={color.value} value={color.value}>
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-4 h-4 rounded-full border" 
                        style={{ backgroundColor: color.value }}
                      />
                      <span>{color.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Enhanced Leave Type Management */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Advanced Configuration</h3>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="space-y-2">
                <Label htmlFor="effectiveFrom">Effective From *</Label>
                <Input
                  id="effectiveFrom"
                  type="date"
                  value={formData.effectiveFrom}
                  onChange={(e) => handleInputChange('effectiveFrom', e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="baseEntitlement">Base Entitlement (Days) *</Label>
                <Input
                  id="baseEntitlement"
                  type="number"
                  min="0"
                  value={formData.baseEntitlement}
                  onChange={(e) => handleInputChange('baseEntitlement', parseInt(e.target.value) || 0)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="space-y-2">
                <Label htmlFor="maxEntitlement">Maximum Entitlement (Days)</Label>
                <Input
                  id="maxEntitlement"
                  type="number"
                  min="0"
                  value={formData.maxEntitlement}
                  onChange={(e) => handleInputChange('maxEntitlement', parseInt(e.target.value) || 0)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="overrideReason">Override Reason</Label>
                <Input
                  id="overrideReason"
                  value={formData.overrideReason || ''}
                  onChange={(e) => handleInputChange('overrideReason', e.target.value)}
                  placeholder="Reason for manual override"
                />
              </div>
            </div>

            {/* Service Progression Rules */}
            <div className="space-y-4 mb-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Service Progression Rules</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newRule: ServiceProgressionRule = {
                      id: `rule-${Date.now()}`,
                      yearsOfService: 0,
                      entitlementDays: formData.baseEntitlement,
                      additionalBenefits: [],
                      notes: '',
                      isActive: true,
                      created_at: new Date().toISOString(),
                      updated_at: new Date().toISOString()
                    };
                    setFormData(prev => ({
                      ...prev,
                      serviceProgression: [...prev.serviceProgression, newRule]
                    }));
                  }}
                >
                  Add Rule
                </Button>
              </div>
              
              <div className="space-y-3">
                {formData.serviceProgression.map((rule, index) => (
                  <div key={rule.id} className="border rounded-lg p-3 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Rule {index + 1}</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setFormData(prev => ({
                            ...prev,
                            serviceProgression: prev.serviceProgression.filter((_, i) => i !== index)
                          }));
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Years of Service</Label>
                        <Input
                          type="number"
                          min="0"
                          value={rule.yearsOfService}
                          onChange={(e) => {
                            const newRules = [...formData.serviceProgression];
                            newRules[index] = { ...rule, yearsOfService: parseInt(e.target.value) || 0 };
                            setFormData(prev => ({ ...prev, serviceProgression: newRules }));
                          }}
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <Label className="text-xs">Entitlement Days</Label>
                        <Input
                          type="number"
                          min="0"
                          value={rule.entitlementDays}
                          onChange={(e) => {
                            const newRules = [...formData.serviceProgression];
                            newRules[index] = { ...rule, entitlementDays: parseInt(e.target.value) || 0 };
                            setFormData(prev => ({ ...prev, serviceProgression: newRules }));
                          }}
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <Label className="text-xs">Notes</Label>
                        <Input
                          value={rule.notes || ''}
                          onChange={(e) => {
                            const newRules = [...formData.serviceProgression];
                            newRules[index] = { ...rule, notes: e.target.value };
                            setFormData(prev => ({ ...prev, serviceProgression: newRules }));
                          }}
                          placeholder="Rule description"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
                        </div>

            {/* Leave Entitlement Calculation */}
            <div className="space-y-4 mb-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Leave Entitlement Calculation</Label>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="yearlyResetType">Calculation Method</Label>
                  <Select 
                    value={formData.yearlyResetType} 
                    onValueChange={(value) => handleInputChange('yearlyResetType', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full_reset">Full Entitlement (Yearly Reset)</SelectItem>
                      <SelectItem value="service_based">Service-Based (Pro-rated)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="resetDate">Reset Date</Label>
                  <Input
                    id="resetDate"
                    type="text"
                    value={formData.resetDate || ''}
                    onChange={(e) => handleInputChange('resetDate', e.target.value)}
                    placeholder="MM-DD (e.g., 01-01)"
                  />
                  <p className="text-xs text-gray-500">Format: MM-DD (e.g., 01-01 for January 1st)</p>
                </div>
              </div>
              
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="text-sm text-blue-800">
                  <strong>Calculation Methods:</strong>
                  <ul className="mt-2 space-y-1">
                    <li>• <strong>Full Entitlement:</strong> Employee gets full entitlement on reset date (e.g., 21 days on Jan 1st)</li>
                    <li>• <strong>Service-Based:</strong> Entitlement calculated based on exact days of service in that year (e.g., employee joining on day 75 gets 75/365 × 21 = 4.32 days)</li>
                  </ul>
                  <p className="mt-2 text-xs text-blue-700">
                    <strong>Note:</strong> Service progression (increased days based on years of service) applies regardless of calculation method. Leave requests can be made in 0.5 day increments (0.5, 1.0, 1.5, 2.0, etc.).
                  </p>
                </div>
              </div>
            </div>
          </div>
  
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Active</Label>
                <p className="text-sm text-muted-foreground">
                  Enable or disable this leave type
                </p>
              </div>
              <Switch
                checked={formData.isActive}
                onCheckedChange={(checked) => handleInputChange('isActive', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Allow Manual Override</Label>
                <p className="text-sm text-muted-foreground">
                  HR can override statutory limits for this leave type
                </p>
              </div>
              <Switch
                checked={formData.allowManualOverride}
                onCheckedChange={(checked) => handleInputChange('allowManualOverride', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Requires Approval</Label>
                <p className="text-sm text-muted-foreground">
                  Leave requests must be approved by managers
                </p>
              </div>
              <Switch
                checked={formData.requiresApproval}
                onCheckedChange={(checked) => handleInputChange('requiresApproval', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Can Carry Over</Label>
                <p className="text-sm text-muted-foreground">
                  Unused days can be carried to next year
                </p>
              </div>
              <Switch
                checked={formData.canCarryOver}
                onCheckedChange={(checked) => handleInputChange('canCarryOver', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Active During Probation</Label>
                <p className="text-sm text-muted-foreground">
                  Allow employees to use this leave type during their probation period
                </p>
              </div>
              <Switch
                checked={formData.isActiveDuringProbation}
                onCheckedChange={(checked) => handleInputChange('isActiveDuringProbation', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Statutory Leave Type</Label>
                <p className="text-sm text-muted-foreground">
                  Mark this as a statutory leave type (government-mandated)
                </p>
              </div>
              <Switch
                checked={formData.isStatutory}
                onCheckedChange={(checked) => handleInputChange('isStatutory', checked)}
              />
            </div>
          </div>
        </form>

        <DialogFooter className="flex justify-between">
          <div className="flex items-center space-x-2">
            {onDelete && leaveType && (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={isSubmitting}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button
              type="submit"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              <Save className="w-4 h-4 mr-2" />
              {isSubmitting ? 'Saving...' : (leaveType ? 'Update' : 'Create')}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
