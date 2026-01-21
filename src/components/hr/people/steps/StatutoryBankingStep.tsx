import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type EmployeeFormData } from "@/hooks/useEmployees";
import { MALAYSIAN_BANKS } from "../../../employee-registration/constants/malaysianData";

interface StatutoryBankingStepProps {
  formData: EmployeeFormData;
  updateFormData: (updates: Partial<EmployeeFormData>) => void;
}

export const StatutoryBankingStep = ({ formData, updateFormData }: StatutoryBankingStepProps) => {
  return (
    <div className="space-y-6">
      {/* Statutory Information Section */}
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
              Maximum 12 characters (SOCSO includes EIS)
            </p>
          </div>
          
          <div>
            <Label htmlFor="incomeTaxNumber">Income Tax Number *</Label>
            <Input
              id="incomeTaxNumber"
              value={formData.incomeTaxNumber}
              onChange={(e) => updateFormData({ 
                incomeTaxNumber: e.target.value,
                taxNumber: e.target.value // Keep taxNumber in sync
              })}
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
      </div>

      {/* Banking Information Section */}
      <div className="space-y-4 pt-6 border-t">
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

