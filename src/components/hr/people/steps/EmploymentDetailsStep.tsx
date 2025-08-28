
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type EmployeeFormData } from "@/hooks/useEmployees";

interface EmploymentDetailsStepProps {
  formData: EmployeeFormData;
  updateFormData: (updates: Partial<EmployeeFormData>) => void;
}

export const EmploymentDetailsStep = ({ formData, updateFormData }: EmploymentDetailsStepProps) => {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Employment Details</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="jobTitle">Job Title *</Label>
            <Input
              id="jobTitle"
              value={formData.jobTitle}
              onChange={(e) => updateFormData({ jobTitle: e.target.value })}
              placeholder="Enter job title"
            />
          </div>
          
          <div>
            <Label htmlFor="department">Department *</Label>
            <Input
              id="department"
              value={formData.department}
              onChange={(e) => updateFormData({ department: e.target.value })}
              placeholder="Enter department"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
