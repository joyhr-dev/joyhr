
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmployeeFormData } from "@/hooks/useEmployees";

interface BankingSalaryStepProps {
  formData: EmployeeFormData;
  updateFormData: (updates: Partial<EmployeeFormData>) => void;
}

export const BankingSalaryStep = ({ formData, updateFormData }: BankingSalaryStepProps) => {
  const handleInputChange = (field: string, value: string) => {
    updateFormData({ [field]: value });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-4">Banking & Salary Information</h3>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="bankName">Bank Name *</Label>
          <Select value={formData.bankName} onValueChange={(value) => handleInputChange('bankName', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select bank" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="maybank">Maybank</SelectItem>
              <SelectItem value="cimb">CIMB Bank</SelectItem>
              <SelectItem value="public-bank">Public Bank</SelectItem>
              <SelectItem value="rhb">RHB Bank</SelectItem>
              <SelectItem value="hong-leong">Hong Leong Bank</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="accountNumber">Account Number *</Label>
          <Input
            id="accountNumber"
            value={formData.accountNumber}
            onChange={(e) => handleInputChange('accountNumber', e.target.value)}
            placeholder="Enter account number"
          />
        </div>
        <div>
          <Label htmlFor="basicSalary">Basic Salary (RM) *</Label>
          <Input
            id="basicSalary"
            type="number"
            value={formData.basicSalary}
            onChange={(e) => handleInputChange('basicSalary', e.target.value)}
            placeholder="0.00"
          />
        </div>
        <div>
          <Label htmlFor="allowances">Allowances (RM)</Label>
          <Input
            id="allowances"
            type="number"
            value={formData.allowances}
            onChange={(e) => handleInputChange('allowances', e.target.value)}
            placeholder="0.00"
          />
        </div>
      </div>
    </div>
  );
};
