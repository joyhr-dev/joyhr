import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type EmployeeFormData } from "@/hooks/useEmployees";
import { MALAYSIAN_STATES } from "../../../employee-registration/constants/malaysianData";

interface AddressEmergencyContactStepProps {
  formData: EmployeeFormData;
  updateFormData: (updates: Partial<EmployeeFormData>) => void;
}

export const AddressEmergencyContactStep = ({ formData, updateFormData }: AddressEmergencyContactStepProps) => {
  return (
    <div className="space-y-6">
      {/* Address Information Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Address Information</h3>
        
        <div>
          <Label htmlFor="address">Address</Label>
          <Input
            id="address"
            value={formData.address || ''}
            onChange={(e) => updateFormData({ address: e.target.value })}
            placeholder="Enter your full address"
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              value={formData.city || ''}
              onChange={(e) => updateFormData({ city: e.target.value })}
              placeholder="Enter city"
            />
          </div>
          
          <div>
            <Label htmlFor="state">State</Label>
            <Select
              value={formData.state || ''}
              onValueChange={(value) => updateFormData({ state: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select state" />
              </SelectTrigger>
              <SelectContent>
                {MALAYSIAN_STATES.map((state) => (
                  <SelectItem key={state} value={state}>
                    {state}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="postcode">Postcode</Label>
            <Input
              id="postcode"
              value={formData.postcode || ''}
              onChange={(e) => updateFormData({ postcode: e.target.value })}
              placeholder="Enter postcode"
            />
          </div>
        </div>
      </div>

      {/* Emergency Contact Information Section */}
      <div className="space-y-4 pt-6 border-t">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Emergency Contact Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="emergencyContactName">Contact Name</Label>
            <Input
              id="emergencyContactName"
              value={formData.emergencyContactName || ''}
              onChange={(e) => updateFormData({ emergencyContactName: e.target.value })}
              placeholder="Enter emergency contact name"
            />
          </div>
          
          <div>
            <Label htmlFor="emergencyContactRelation">Relationship</Label>
            <Input
              id="emergencyContactRelation"
              value={formData.emergencyContactRelation || ''}
              onChange={(e) => updateFormData({ emergencyContactRelation: e.target.value })}
              placeholder="e.g., Spouse, Parent, Sibling"
            />
          </div>
          
          <div>
            <Label htmlFor="emergencyContactPhone">Phone Number</Label>
            <Input
              id="emergencyContactPhone"
              value={formData.emergencyContactPhone || ''}
              onChange={(e) => updateFormData({ emergencyContactPhone: e.target.value })}
              placeholder="Enter emergency contact phone number"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

