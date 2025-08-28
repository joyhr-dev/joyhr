import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { type EmployeeFormData } from "@/hooks/useEmployees";

interface StatutoryInformationStepProps {
  formData: EmployeeFormData;
  updateFormData: (updates: Partial<EmployeeFormData>) => void;
}

export const StatutoryInformationStep = ({ formData, updateFormData }: StatutoryInformationStepProps) => {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Statutory Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="epfNumber">EPF Number *</Label>
            <Input
              id="epfNumber"
              value={formData.epfNumber}
              onChange={(e) => updateFormData({ epfNumber: e.target.value })}
              placeholder="Enter EPF number"
              maxLength={9}
            />
            <p className="text-xs text-gray-500 mt-1">
              Maximum 9 characters
            </p>
          </div>
          
          <div>
            <Label htmlFor="socsoNumber">SOCSO Number *</Label>
            <Input
              id="socsoNumber"
              value={formData.socsoNumber}
              onChange={(e) => updateFormData({ socsoNumber: e.target.value })}
              placeholder="Enter SOCSO number"
              maxLength={12}
            />
            <p className="text-xs text-gray-500 mt-1">
              Maximum 12 characters
            </p>
          </div>
          
          <div>
            <Label htmlFor="incomeTaxNumber">Income Tax Number *</Label>
            <Input
              id="incomeTaxNumber"
              value={formData.incomeTaxNumber}
              onChange={(e) => updateFormData({ incomeTaxNumber: e.target.value })}
              placeholder="Enter Income Tax number"
              maxLength={20}
            />
            <p className="text-xs text-gray-500 mt-1">
              Maximum 20 characters
            </p>
          </div>
          
          <div>
            <Label htmlFor="zakatNumber">Zakat Number</Label>
            <Input
              id="zakatNumber"
              value={formData.zakatNumber || ''}
              onChange={(e) => updateFormData({ zakatNumber: e.target.value })}
              placeholder="Enter Zakat number (optional)"
              maxLength={20}
            />
            <p className="text-xs text-gray-500 mt-1">
              Maximum 20 characters (optional)
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Switch
            id="isDisabled"
            checked={formData.isDisabled}
            onCheckedChange={(checked) => updateFormData({ isDisabled: checked })}
          />
          <Label htmlFor="isDisabled">Are you a disabled individual?</Label>
        </div>
      </div>
    </div>
  );
};
