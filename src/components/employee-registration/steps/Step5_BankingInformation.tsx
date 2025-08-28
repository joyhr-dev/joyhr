import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegistrationFormData } from "@/types/employee-registration";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Info, Shield } from "lucide-react";
import { MALAYSIAN_BANKS } from "../constants/malaysianData";

interface StepProps {
  formData: RegistrationFormData;
  updateFormData: (updates: Partial<RegistrationFormData>) => void;
  isInviteFlow: boolean;
}

export const Step5_BankingInformation = ({ formData, updateFormData, isInviteFlow }: StepProps) => {
  return (
    <div className="space-y-6">
      {/* Banking Information Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Banking Information</h3>
        
        <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <Info className="w-4 h-4 text-blue-600" />
          <span className="text-sm text-blue-700">
            Your banking information is required for salary payments. All information is encrypted and secure.
          </span>
        </div>

        <div>
          <Label htmlFor="bankName">Bank Name *</Label>
          <Select value={formData.bankName} onValueChange={(value) => updateFormData({ bankName: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select your bank" />
            </SelectTrigger>
            <SelectContent className="max-h-60">
              {MALAYSIAN_BANKS.map((bank) => (
                <SelectItem key={bank} value={bank}>
                  {bank}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-gray-500 mt-1">
            Select your bank from the list above. If your bank is not listed, please contact HR.
          </p>
        </div>

        <div>
          <Label htmlFor="bankAccountNumber">Bank Account Number *</Label>
          <Input
            id="bankAccountNumber"
            value={formData.bankAccountNumber}
            onChange={(e) => updateFormData({ bankAccountNumber: e.target.value })}
            placeholder="Enter your bank account number"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Please double-check your account number to ensure accurate salary payments
          </p>
        </div>
      </div>

      {/* Security Notice */}
      <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
        <Shield className="w-4 h-4 text-green-600" />
        <span className="text-sm text-green-700">
          <strong>Security:</strong> Your banking information is encrypted and only accessible to authorized HR personnel for payroll processing.
        </span>
      </div>
    </div>
  );
};

