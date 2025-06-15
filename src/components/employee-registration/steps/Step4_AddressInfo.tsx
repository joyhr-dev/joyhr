
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RegistrationFormData } from "@/types/employee-registration";

interface StepProps {
  formData: RegistrationFormData;
  updateFormData: (updates: Partial<RegistrationFormData>) => void;
}

export const Step4_AddressInfo = ({ formData, updateFormData }: StepProps) => (
  <div className="space-y-4">
    <div>
      <Label htmlFor="address">Address *</Label>
      <Textarea
        id="address"
        value={formData.address}
        onChange={(e) => updateFormData({ address: e.target.value })}
        placeholder="Enter your full address"
        required
      />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <Label htmlFor="city">City *</Label>
        <Input
          id="city"
          value={formData.city}
          onChange={(e) => updateFormData({ city: e.target.value })}
          placeholder="City"
          required
        />
      </div>
      <div>
        <Label htmlFor="state">State *</Label>
        <Input
          id="state"
          value={formData.state}
          onChange={(e) => updateFormData({ state: e.target.value })}
          placeholder="State"
          required
        />
      </div>
    </div>
    <div>
      <Label htmlFor="postcode">Postcode</Label>
      <Input
        id="postcode"
        value={formData.postcode}
        onChange={(e) => updateFormData({ postcode: e.target.value })}
        placeholder="Postcode"
      />
    </div>
  </div>
);
