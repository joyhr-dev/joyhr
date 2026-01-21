import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type EmployeeFormData } from "@/hooks/useEmployees";
import { MALAYSIAN_BANKS } from "../../../employee-registration/constants/malaysianData";

interface BankingInformationStepProps {
  formData: EmployeeFormData;
  updateFormData: (updates: Partial<EmployeeFormData>) => void;
}

export const BankingInformationStep = ({ formData, updateFormData }: BankingInformationStepProps) => {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Banking Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="bankName">Bank Name *</Label>
            <Select
              value={formData.bankName}
              onValueChange={(value) => updateFormData({ bankName: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select bank" />
              </SelectTrigger>
              <SelectContent>
                {MALAYSIAN_BANKS.map((bank) => (
                  <SelectItem key={bank} value={bank}>
                    {bank}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="bankAccountNumber">Account Number *</Label>
            <Input
              id="bankAccountNumber"
              value={formData.bankAccountNumber}
              onChange={(e) => {
                const value = e.target.value;
                updateFormData({ 
                  bankAccountNumber: value,
                  accountNumber: value // Keep accountNumber in sync for database mapping
                });
              }}
              placeholder="Enter bank account number"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
