import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegistrationFormData } from "@/types/employee-registration";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Info } from "lucide-react";
import { MARITAL_STATUS_OPTIONS } from "../constants/malaysianData";

interface StepProps {
  formData: RegistrationFormData;
  updateFormData: (updates: Partial<RegistrationFormData>) => void;
  isInviteFlow: boolean;
}

export const Step3_PersonalStatus = ({ formData, updateFormData, isInviteFlow }: StepProps) => {
  // Debug logging for validation
  console.log('Step3 Debug - Current form data:', {
    hasChildrenUnder18: formData.hasChildrenUnder18,
    numberOfChildren: formData.numberOfChildren,
    childrenInHigherEducation: formData.childrenInHigherEducation,
    hasDisabledChildren: formData.hasDisabledChildren,
    disabledChildrenCount: formData.disabledChildrenCount,
    disabledChildrenInHigherEducation: formData.disabledChildrenInHigherEducation,
    totalAccountedFor: (formData.childrenInHigherEducation || 0) + (formData.disabledChildrenCount || 0),
    validationPassed: !formData.hasChildrenUnder18 || formData.numberOfChildren === 0 || 
      (formData.childrenInHigherEducation || 0) + (formData.disabledChildrenCount || 0) <= formData.numberOfChildren
  });

  const handleMaritalStatusChange = (status: string) => {
    updateFormData({ 
      maritalStatus: status,
      spouseWorking: status === "Married" ? formData.spouseWorking : false
    });
  };

  const handleChildrenChange = (hasChildren: boolean) => {
    updateFormData({ 
      hasChildrenUnder18: hasChildren,
      numberOfChildren: hasChildren ? formData.numberOfChildren : 0,
      childrenInHigherEducation: hasChildren ? formData.childrenInHigherEducation : 0,
      hasDisabledChildren: hasChildren ? formData.hasDisabledChildren : false,
      disabledChildrenInHigherEducation: hasChildren ? formData.disabledChildrenInHigherEducation : 0
    });
  };

  const handleDisabledChildrenChange = (hasDisabled: boolean) => {
    updateFormData({ 
      hasDisabledChildren: hasDisabled,
      disabledChildrenInHigherEducation: hasDisabled ? formData.disabledChildrenInHigherEducation : 0
    });
  };

  return (
    <div className="space-y-6">
      {/* Information Header */}
      <div className="flex items-center gap-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <Info className="w-5 h-5 text-blue-600" />
        <div>
          <h4 className="font-medium text-blue-900">Monthly Tax Deduction (MTD) Information</h4>
          <p className="text-sm text-blue-700">
            This information is required for accurate tax calculations and benefits determination. 
            It affects your monthly tax deductions and eligibility for certain tax reliefs.
          </p>
        </div>
      </div>

      {/* Marital Status Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Marital Status</h3>
        
        <div>
          <Label htmlFor="maritalStatus">Marital Status *</Label>
          <Select value={formData.maritalStatus} onValueChange={handleMaritalStatusChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select your marital status" />
            </SelectTrigger>
            <SelectContent>
              {MARITAL_STATUS_OPTIONS.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-gray-500 mt-1">
            Your marital status affects tax calculations and benefits
          </p>
        </div>

        {formData.maritalStatus === "Married" && (
          <div className="ml-6 space-y-3">
            <div className="flex items-center space-x-2">
              <Switch
                id="spouseWorking"
                checked={formData.spouseWorking}
                onCheckedChange={(checked) => updateFormData({ spouseWorking: checked })}
              />
              <Label htmlFor="spouseWorking">Is your spouse currently working?</Label>
            </div>
            <p className="text-xs text-gray-500">
              This information is required for tax calculations and benefits
            </p>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="spouseDisabled"
                checked={formData.spouseDisabled || false}
                onCheckedChange={(checked) => updateFormData({ spouseDisabled: checked })}
              />
              <Label htmlFor="spouseDisabled">Is your spouse disabled?</Label>
            </div>
            <p className="text-xs text-gray-500">
              This information affects tax relief calculations
            </p>
          </div>
        )}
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



      {/* Validation Messages */}
      {formData.hasChildrenUnder18 && formData.numberOfChildren === 0 && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <span className="text-sm text-red-700">
            Please specify the number of children you have below 18 years old
          </span>
        </div>
      )}
      
      {/* Validate that children in higher education don't exceed total children */}
      {formData.hasChildrenUnder18 && formData.numberOfChildren > 0 && 
       formData.childrenInHigherEducation > formData.numberOfChildren && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <span className="text-sm text-red-700">
            Number of children in higher education cannot exceed total number of children below 18
          </span>
        </div>
      )}
      
      {/* Validate that disabled children don't exceed total children */}
      {formData.hasDisabledChildren && formData.disabledChildrenCount > formData.numberOfChildren && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <span className="text-sm text-red-700">
            Number of disabled children cannot exceed total number of children below 18
          </span>
        </div>
      )}
      
      {/* Validate that disabled children in higher education don't exceed disabled children count */}
      {formData.hasDisabledChildren && formData.disabledChildrenInHigherEducation > formData.disabledChildrenCount && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <span className="text-sm text-red-700">
            Number of disabled children in higher education cannot exceed total number of disabled children
          </span>
        </div>
      )}
      

    </div>
  );
};
