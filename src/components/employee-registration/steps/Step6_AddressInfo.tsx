import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegistrationFormData } from "@/types/employee-registration";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MALAYSIAN_STATES } from "../constants/malaysianData";

interface StepProps {
  formData: RegistrationFormData;
  updateFormData: (updates: Partial<RegistrationFormData>) => void;
  isInviteFlow: boolean;
}

export const Step6_AddressInfo = ({ formData, updateFormData, isInviteFlow }: StepProps) => {
  return (
    <div className="space-y-6">
      {/* Address Information Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Address Information</h3>
        
        <div>
          <Label htmlFor="address">Address *</Label>
          <Input
            id="address"
            value={formData.address}
            onChange={(e) => updateFormData({ address: e.target.value })}
            placeholder="Enter your complete address"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Please provide your complete residential address
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="city">City *</Label>
            <Input
              id="city"
              value={formData.city}
              onChange={(e) => updateFormData({ city: e.target.value })}
              placeholder="Enter your city"
              required
            />
          </div>

          <div>
            <Label htmlFor="state">State *</Label>
            <Select value={formData.state} onValueChange={(value) => updateFormData({ state: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select your state" />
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
        </div>

        <div>
          <Label htmlFor="postcode">Postcode *</Label>
          <Input
            id="postcode"
            value={formData.postcode}
            onChange={(e) => updateFormData({ postcode: e.target.value })}
            placeholder="Enter your postcode (e.g., 50000)"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Malaysian postcodes are typically 5 digits
          </p>
        </div>
      </div>
    </div>
  );
};

