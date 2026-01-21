import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { type EmployeeFormData } from "@/hooks/useEmployees";
import { MARITAL_STATUS_OPTIONS } from "../../../employee-registration/constants/malaysianData";

interface PersonalStatusStepProps {
  formData: EmployeeFormData;
  updateFormData: (updates: Partial<EmployeeFormData>) => void;
}

export const PersonalStatusStep = ({ formData, updateFormData }: PersonalStatusStepProps) => {
  const handleChildrenChange = (checked: boolean) => {
    updateFormData({ 
      hasChildrenUnder18: checked,
      numberOfChildren: checked ? 1 : 0,
      childrenInHigherEducation: checked ? 0 : undefined,
      hasDisabledChildren: false,
      disabledChildrenCount: undefined,
      disabledChildrenInHigherEducation: undefined
    });
  };

  const handleDisabledChildrenChange = (checked: boolean) => {
    updateFormData({ 
      hasDisabledChildren: checked,
      disabledChildrenCount: checked ? 1 : undefined,
      disabledChildrenInHigherEducation: checked ? 0 : undefined
    });
  };

  return (
    <div className="space-y-6">
      {/* Marital Status Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Marital Status</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="maritalStatus">Marital Status</Label>
            <Select
              value={formData.maritalStatus || ''}
              onValueChange={(value) => updateFormData({ maritalStatus: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select marital status" />
              </SelectTrigger>
              <SelectContent>
                {MARITAL_STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {formData.maritalStatus === 'Married' && (
            <>
              <div>
                <Label htmlFor="spouseWorking">Spouse Working Status</Label>
                <div className="flex items-center space-x-2 mt-2">
                  <Switch
                    id="spouseWorking"
                    checked={formData.spouseWorking || false}
                    onCheckedChange={(checked) => updateFormData({ spouseWorking: checked })}
                  />
                  <Label htmlFor="spouseWorking">Spouse is working</Label>
                </div>
              </div>
              
              <div>
                <Label htmlFor="spouseDisabled">Spouse Disability Status</Label>
                <div className="flex items-center space-x-2 mt-2">
                  <Switch
                    id="spouseDisabled"
                    checked={formData.spouseDisabled || false}
                    onCheckedChange={(checked) => updateFormData({ spouseDisabled: checked })}
                  />
                  <Label htmlFor="spouseDisabled">Is your spouse disabled?</Label>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Disability Status Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Disability Status</h3>
        
        <div className="flex items-center space-x-2">
          <Switch
            id="isDisabled"
            checked={formData.isDisabled}
            onCheckedChange={(checked) => updateFormData({ isDisabled: checked })}
          />
          <Label htmlFor="isDisabled">Are you a disabled individual?</Label>
        </div>
        <p className="text-xs text-gray-500 ml-8">
          This information is used for tax relief calculations
        </p>
      </div>

      {/* Children Information Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Children Information</h3>
        
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Switch
              id="hasChildrenUnder18"
              checked={formData.hasChildrenUnder18}
              onCheckedChange={handleChildrenChange}
            />
            <Label htmlFor="hasChildrenUnder18">Do you have any children below 18 years old?</Label>
          </div>
          
          {formData.hasChildrenUnder18 && (
            <div className="ml-6 space-y-3">
              <div>
                <Label htmlFor="numberOfChildren">How many children do you have below 18 years old?</Label>
                <Input
                  id="numberOfChildren"
                  type="number"
                  min="1"
                  max="20"
                  value={formData.numberOfChildren || ""}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "") {
                      updateFormData({ numberOfChildren: 0 });
                    } else {
                      const numValue = parseInt(value);
                      if (!isNaN(numValue) && numValue >= 0) {
                        updateFormData({ numberOfChildren: numValue });
                      }
                    }
                  }}
                  placeholder="Enter number of children below 18"
                />
                <p className="text-xs text-gray-500 mt-1">
                  This should only include children below 18 years old
                </p>
              </div>
              
              <div>
                <Label htmlFor="childrenInHigherEducation">Out of these children below 18 years old, how many are receiving higher education?</Label>
                <Input
                  id="childrenInHigherEducation"
                  type="number"
                  min="0"
                  max={formData.numberOfChildren}
                  value={formData.childrenInHigherEducation || ""}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "") {
                      updateFormData({ childrenInHigherEducation: undefined });
                    } else {
                      const numValue = parseInt(value);
                      if (!isNaN(numValue) && numValue >= 0) {
                        updateFormData({ childrenInHigherEducation: numValue });
                      }
                    }
                  }}
                  placeholder="Enter number of children in higher education"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Children studying in universities, colleges, or similar institutions
                </p>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="hasDisabledChildren"
                  checked={formData.hasDisabledChildren}
                  onCheckedChange={handleDisabledChildrenChange}
                />
                <Label htmlFor="hasDisabledChildren">Do you have any disabled children?</Label>
              </div>
              
              {formData.hasDisabledChildren && (
                <div className="ml-6 space-y-3">
                  <div>
                    <Label htmlFor="disabledChildrenCount">How many disabled children do you have?</Label>
                    <Input
                      id="disabledChildrenCount"
                      type="number"
                      min="1"
                      max={formData.numberOfChildren}
                      value={formData.disabledChildrenCount || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === "") {
                          updateFormData({ disabledChildrenCount: undefined });
                        } else {
                          const numValue = parseInt(value);
                          if (!isNaN(numValue) && numValue >= 0) {
                            updateFormData({ disabledChildrenCount: numValue });
                          }
                        }
                      }}
                      placeholder="Enter number of disabled children"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="disabledChildrenInHigherEducation">Out of your disabled children, how many are receiving higher education?</Label>
                    <Input
                      id="disabledChildrenInHigherEducation"
                      type="number"
                      min="0"
                      max={formData.disabledChildrenCount || 0}
                      value={formData.disabledChildrenInHigherEducation || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === "") {
                          updateFormData({ disabledChildrenInHigherEducation: undefined });
                        } else {
                          const numValue = parseInt(value);
                          if (!isNaN(numValue) && numValue >= 0) {
                            updateFormData({ disabledChildrenInHigherEducation: numValue });
                          }
                        }
                      }}
                      placeholder="Enter number of disabled children in higher education"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Disabled children studying in universities, colleges, or similar institutions
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
