import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type EmployeeFormData } from "@/hooks/useEmployees";

interface EmergencyContactStepProps {
  formData: EmployeeFormData;
  updateFormData: (updates: Partial<EmployeeFormData>) => void;
}

export const EmergencyContactStep = ({ formData, updateFormData }: EmergencyContactStepProps) => {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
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
