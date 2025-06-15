
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RegistrationFormData } from "@/types/employee-registration";

interface StepProps {
  formData: RegistrationFormData;
  updateFormData: (updates: Partial<RegistrationFormData>) => void;
}

export const Step2_PersonalDetails = ({ formData, updateFormData }: StepProps) => (
  <div className="space-y-4">
    <div>
      <Label htmlFor="icNumber">IC Number</Label>
      <Input
        id="icNumber"
        value={formData.icNumber}
        onChange={(e) => updateFormData({ icNumber: e.target.value })}
        placeholder="Enter your IC number"
      />
    </div>
    <div>
      <Label htmlFor="passportNumber">Passport Number</Label>
      <Input
        id="passportNumber"
        value={formData.passportNumber}
        onChange={(e) => updateFormData({ passportNumber: e.target.value })}
        placeholder="Enter your passport number"
      />
    </div>
    <div>
      <Label htmlFor="dateOfBirth">Date of Birth</Label>
      <Input
        id="dateOfBirth"
        type="date"
        value={formData.dateOfBirth}
        onChange={(e) => updateFormData({ dateOfBirth: e.target.value })}
      />
    </div>
    <div>
      <Label htmlFor="gender">Gender</Label>
      <Select value={formData.gender} onValueChange={(value) => updateFormData({ gender: value })}>
        <SelectTrigger>
          <SelectValue placeholder="Select gender" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Male">Male</SelectItem>
          <SelectItem value="Female">Female</SelectItem>
        </SelectContent>
      </Select>
    </div>
    <div>
      <Label htmlFor="nationality">Nationality</Label>
      <Input
        id="nationality"
        value={formData.nationality}
        onChange={(e) => updateFormData({ nationality: e.target.value })}
        placeholder="Nationality"
      />
    </div>
  </div>
);
