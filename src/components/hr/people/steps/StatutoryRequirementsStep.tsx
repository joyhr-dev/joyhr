
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield } from "lucide-react";
import { EmployeeFormData } from "@/hooks/useEmployees";

interface StatutoryRequirementsStepProps {
  formData: EmployeeFormData;
  updateFormData: (updates: Partial<EmployeeFormData>) => void;
}

export const StatutoryRequirementsStep = ({ formData, updateFormData }: StatutoryRequirementsStepProps) => {
  const handleInputChange = (field: string, value: string) => {
    updateFormData({ [field]: value });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-4">Malaysian Statutory Requirements</h3>
      <div className="bg-blue-50 p-4 rounded-lg mb-4">
        <p className="text-sm text-blue-800">
          <Shield className="w-4 h-4 inline mr-2" />
          Required for all Malaysian employees as per Employment Act 1955
        </p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="epfNumber">EPF Number *</Label>
          <Input
            id="epfNumber"
            value={formData.epfNumber}
            onChange={(e) => handleInputChange('epfNumber', e.target.value)}
            placeholder="Enter EPF number"
          />
        </div>
        <div>
          <Label htmlFor="socsoNumber">SOCSO Number *</Label>
          <Input
            id="socsoNumber"
            value={formData.socsoNumber}
            onChange={(e) => handleInputChange('socsoNumber', e.target.value)}
            placeholder="Enter SOCSO number"
          />
        </div>
        <div>
          <Label htmlFor="eisNumber">EIS Number</Label>
          <Input
            id="eisNumber"
            value={formData.eisNumber}
            onChange={(e) => handleInputChange('eisNumber', e.target.value)}
            placeholder="Enter EIS number"
          />
        </div>
        <div>
          <Label htmlFor="taxNumber">Income Tax Number</Label>
          <Input
            id="taxNumber"
            value={formData.taxNumber}
            onChange={(e) => handleInputChange('taxNumber', e.target.value)}
            placeholder="Enter tax file number"
          />
        </div>
      </div>
    </div>
  );
};
