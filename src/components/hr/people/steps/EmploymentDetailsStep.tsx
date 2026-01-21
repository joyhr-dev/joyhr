
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type EmployeeFormData } from "@/hooks/useEmployees";
import { AllowanceSelection, type AllowanceEntry } from "./AllowanceSelection";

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
          
          <div>
            <Label htmlFor="employeeId">Employee ID</Label>
            <Input
              id="employeeId"
              value={formData.employeeId || ''}
              onChange={(e) => updateFormData({ employeeId: e.target.value })}
              placeholder="Enter employee ID (optional)"
            />
          </div>
          
          <div>
            <Label htmlFor="startDate">Start Date *</Label>
            <Input
              id="startDate"
              type="date"
              value={formData.startDate || ''}
              onChange={(e) => updateFormData({ startDate: e.target.value })}
            />
          </div>
          
          <div>
            <Label htmlFor="employmentType">Employment Type *</Label>
            <Select
              value={formData.employmentType || 'Permanent'}
              onValueChange={(value) => updateFormData({ employmentType: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select employment type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Permanent">Permanent</SelectItem>
                <SelectItem value="Contract">Contract</SelectItem>
                <SelectItem value="Temporary">Temporary</SelectItem>
                <SelectItem value="Part-time">Part-time</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="employmentStatus">Employment Status *</Label>
            <Select
              value={formData.employmentStatus || 'active'}
              onValueChange={(value) => updateFormData({ employmentStatus: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="probation">Probation</SelectItem>
                <SelectItem value="no_user_account">No User Account</SelectItem>
                <SelectItem value="permanent">Permanent</SelectItem>
                <SelectItem value="retrenched">Retrenched</SelectItem>
                <SelectItem value="resigned">Resigned</SelectItem>
                <SelectItem value="terminated">Terminated</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="endDate">End Date</Label>
            <Input
              id="endDate"
              type="date"
              value={formData.endDate || ''}
              onChange={(e) => updateFormData({ endDate: e.target.value })}
              placeholder="Leave empty for active employees"
            />
            <p className="text-xs text-gray-500 mt-1">
              Leave empty for active employees. Set when employment ends.
            </p>
          </div>
          
          <div>
            <Label htmlFor="probationPeriod">Probation Period (months)</Label>
            <Input
              id="probationPeriod"
              type="number"
              value={formData.probationPeriod || '3'}
              onChange={(e) => updateFormData({ probationPeriod: e.target.value })}
              placeholder="3"
              min="0"
              max="12"
            />
          </div>
          
          <div>
            <Label htmlFor="reportingManager">Reporting Manager</Label>
            <Input
              id="reportingManager"
              value={formData.reportingManager || ''}
              onChange={(e) => updateFormData({ reportingManager: e.target.value })}
              placeholder="Enter reporting manager name (optional)"
            />
          </div>
          
          <div>
            <Label htmlFor="workLocation">Work Location</Label>
            <Input
              id="workLocation"
              value={formData.workLocation || ''}
              onChange={(e) => updateFormData({ workLocation: e.target.value })}
              placeholder="Enter work location (optional)"
            />
          </div>
        </div>
        
        <div className="mt-6 pt-4 border-t">
          <h4 className="text-md font-semibold text-gray-900 mb-4">Salary Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <Label htmlFor="basicSalary">Basic Salary (RM) *</Label>
              <Input
                id="basicSalary"
                type="number"
                step="0.01"
                min="0"
                value={formData.basicSalary || ''}
                onChange={(e) => updateFormData({ basicSalary: e.target.value })}
                placeholder="0.00"
              />
            </div>
          </div>
          
          <div className="mt-4">
            <AllowanceSelection
              allowances={formData.allowanceEntries || []}
              onAllowancesChange={(allowances: AllowanceEntry[]) => {
                // Calculate total for legacy field
                const total = allowances.reduce((sum, a) => sum + (a.amount || 0), 0);
                updateFormData({ 
                  allowanceEntries: allowances,
                  allowances: total.toString() // Keep legacy field in sync
                });
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
