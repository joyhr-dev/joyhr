
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegistrationFormData } from "@/types/employee-registration";

interface StepProps {
  formData: RegistrationFormData;
  updateFormData: (updates: Partial<RegistrationFormData>) => void;
  isInviteFlow: boolean;
}

export const Step1_BasicInfo = ({ formData, updateFormData, isInviteFlow }: StepProps) => (
  <div className="space-y-4">
    <div>
      <Label htmlFor="fullName">Full Name *</Label>
      <Input
        id="fullName"
        value={formData.fullName}
        onChange={(e) => updateFormData({ fullName: e.target.value })}
        placeholder="Enter your full name"
        required
        disabled={isInviteFlow}
      />
    </div>
    <div>
      <Label htmlFor="email">Email Address *</Label>
      <Input
        id="email"
        type="email"
        value={formData.email}
        onChange={(e) => updateFormData({ email: e.target.value })}
        placeholder="Enter your email address"
        required
        disabled={isInviteFlow}
      />
    </div>
    <div>
      <Label htmlFor="phone">Phone Number *</Label>
      <Input
        id="phone"
        value={formData.phone}
        onChange={(e) => updateFormData({ phone: e.target.value })}
        placeholder="Enter your phone number"
        required
      />
    </div>
  </div>
);
