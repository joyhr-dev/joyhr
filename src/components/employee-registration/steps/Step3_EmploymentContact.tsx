
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegistrationFormData } from "@/types/employee-registration";

interface StepProps {
  formData: RegistrationFormData;
  updateFormData: (updates: Partial<RegistrationFormData>) => void;
}

export const Step3_EmploymentContact = ({ formData, updateFormData }: StepProps) => (
  <div className="space-y-4">
    <div>
      <Label htmlFor="jobTitle">Job Title *</Label>
      <Input
        id="jobTitle"
        value={formData.jobTitle}
        onChange={(e) => updateFormData({ jobTitle: e.target.value })}
        placeholder="Enter your job title"
        required
      />
    </div>
    <div>
      <Label htmlFor="department">Department *</Label>
      <Input
        id="department"
        value={formData.department}
        onChange={(e) => updateFormData({ department: e.target.value })}
        placeholder="Enter your department"
        required
      />
    </div>
    <div>
      <Label htmlFor="emergencyContactName">Emergency Contact Name</Label>
      <Input
        id="emergencyContactName"
        value={formData.emergencyContactName}
        onChange={(e) => updateFormData({ emergencyContactName: e.target.value })}
        placeholder="Emergency contact name"
      />
    </div>
    <div>
      <Label htmlFor="emergencyContactRelation">Emergency Contact Relation</Label>
      <Input
        id="emergencyContactRelation"
        value={formData.emergencyContactRelation}
        onChange={(e) => updateFormData({ emergencyContactRelation: e.target.value })}
        placeholder="Relationship to emergency contact"
      />
    </div>
    <div>
      <Label htmlFor="emergencyContactPhone">Emergency Contact Phone</Label>
      <Input
        id="emergencyContactPhone"
        value={formData.emergencyContactPhone}
        onChange={(e) => updateFormData({ emergencyContactPhone: e.target.value })}
        placeholder="Emergency contact phone number"
      />
    </div>
  </div>
);
