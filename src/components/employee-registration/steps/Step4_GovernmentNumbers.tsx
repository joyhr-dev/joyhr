import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegistrationFormData } from "@/types/employee-registration";
import { Switch } from "@/components/ui/switch";
import { Info } from "lucide-react";

interface StepProps {
  formData: RegistrationFormData;
  updateFormData: (updates: Partial<RegistrationFormData>) => void;
  isInviteFlow: boolean;
}

export const Step4_GovernmentNumbers = ({ formData, updateFormData, isInviteFlow }: StepProps) => {
  return (
    <div className="space-y-6">
      {/* Statutory Information Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Statutory Information</h3>
        
        <div className="space-y-3">
          <div>
            <Label htmlFor="epfNumber">EPF Number</Label>
            <Input
              id="epfNumber"
              value={formData.epfNumber}
              onChange={(e) => updateFormData({ epfNumber: e.target.value })}
              placeholder="Enter your EPF number"
              maxLength={9}
            />
            <p className="text-xs text-gray-500 mt-1">
              Maximum 9 characters
            </p>
          </div>
          
          <div>
            <Label htmlFor="socsoNumber">SOCSO Number</Label>
            <Input
              id="socsoNumber"
              value={formData.socsoNumber}
              onChange={(e) => updateFormData({ socsoNumber: e.target.value })}
              placeholder="Enter your SOCSO number"
              maxLength={12}
            />
            <p className="text-xs text-gray-500 mt-1">
              Maximum 12 characters
            </p>
          </div>
          
          <div>
            <Label htmlFor="incomeTaxNumber">Income Tax Number</Label>
            <Input
              id="incomeTaxNumber"
              value={formData.incomeTaxNumber}
              onChange={(e) => updateFormData({ incomeTaxNumber: e.target.value })}
              placeholder="Enter your income tax number"
              maxLength={20}
            />
            <p className="text-xs text-gray-500 mt-1">
              Maximum 20 characters
            </p>
          </div>
          
          <div>
            <Label htmlFor="zakatNumber">Zakat Number (Optional)</Label>
            <Input
              id="zakatNumber"
              value={formData.zakatNumber || ""}
              onChange={(e) => updateFormData({ zakatNumber: e.target.value })}
              placeholder="Enter your zakat number (if applicable)"
              maxLength={20}
            />
            <p className="text-xs text-gray-500 mt-1">
              Maximum 20 characters. This field is optional.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

