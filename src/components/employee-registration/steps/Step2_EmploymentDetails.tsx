import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegistrationFormData } from "@/types/employee-registration";

interface StepProps {
  formData: RegistrationFormData;
  updateFormData: (updates: Partial<RegistrationFormData>) => void;
  isInviteFlow: boolean;
}

export const Step2_EmploymentDetails = ({ formData, updateFormData, isInviteFlow }: StepProps) => {
  return (
    <div className="space-y-6">
      {/* Employment Details Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Employment Details</h3>
        
        <div className="space-y-3">
          <div>
            <Label htmlFor="jobTitle">Job Title</Label>
            <Input
              id="jobTitle"
              value={formData.jobTitle}
              onChange={(e) => updateFormData({ jobTitle: e.target.value })}
              placeholder="Enter your job title"
            />
          </div>
          
          <div>
            <Label htmlFor="department">Department</Label>
            <Input
              id="department"
              value={formData.department}
              onChange={(e) => updateFormData({ department: e.target.value })}
              placeholder="Enter your department"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
