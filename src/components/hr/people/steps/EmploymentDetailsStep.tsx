
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmployeeFormData } from "@/hooks/useEmployees";

interface EmploymentDetailsStepProps {
  formData: EmployeeFormData;
  updateFormData: (updates: Partial<EmployeeFormData>) => void;
}

export const EmploymentDetailsStep = ({ formData, updateFormData }: EmploymentDetailsStepProps) => {
  const handleInputChange = (field: string, value: string) => {
    updateFormData({ [field]: value });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-4">Employment Details</h3>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="employeeId">Employee ID *</Label>
          <Input
            id="employeeId"
            value={formData.employeeId}
            onChange={(e) => handleInputChange('employeeId', e.target.value)}
            placeholder="Auto-generated or manual"
          />
        </div>
        <div>
          <Label htmlFor="jobTitle">Job Title *</Label>
          <Input
            id="jobTitle"
            value={formData.jobTitle}
            onChange={(e) => handleInputChange('jobTitle', e.target.value)}
            placeholder="Enter job title"
          />
        </div>
        <div>
          <Label htmlFor="department">Department *</Label>
          <Select value={formData.department} onValueChange={(value) => handleInputChange('department', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="engineering">Engineering</SelectItem>
              <SelectItem value="hr">Human Resources</SelectItem>
              <SelectItem value="finance">Finance</SelectItem>
              <SelectItem value="marketing">Marketing</SelectItem>
              <SelectItem value="sales">Sales</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="startDate">Start Date *</Label>
          <Input
            id="startDate"
            type="date"
            value={formData.startDate}
            onChange={(e) => handleInputChange('startDate', e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="employmentType">Employment Type *</Label>
          <Select value={formData.employmentType} onValueChange={(value) => handleInputChange('employmentType', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="permanent">Permanent</SelectItem>
              <SelectItem value="contract">Contract</SelectItem>
              <SelectItem value="probation">Probation</SelectItem>
              <SelectItem value="internship">Internship</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="probationPeriod">Probation Period (months)</Label>
          <Select value={formData.probationPeriod} onValueChange={(value) => handleInputChange('probationPeriod', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 month</SelectItem>
              <SelectItem value="3">3 months</SelectItem>
              <SelectItem value="6">6 months</SelectItem>
              <SelectItem value="12">12 months</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Reporting Structure Section */}
        <div className="col-span-full">
          <h4 className="text-md font-medium mb-3 text-gray-800">Reporting Structure</h4>
        </div>
        <div>
          <Label htmlFor="reportsTo">Reports To</Label>
          <Input
            id="reportsTo"
            value={formData.reportingManager}
            onChange={(e) => handleInputChange('reportingManager', e.target.value)}
            placeholder="Enter supervisor/manager name"
          />
        </div>

        {/* Approval Details Section */}
        <div className="col-span-full">
          <h4 className="text-md font-medium mb-3 text-gray-800">Approval Details</h4>
        </div>
        <div>
          <Label htmlFor="leaveFirstApprover">Leave - First Approver</Label>
          <Input
            id="leaveFirstApprover"
            value={formData.leaveFirstApprover || ''}
            onChange={(e) => handleInputChange('leaveFirstApprover', e.target.value)}
            placeholder="Enter first approver for leave requests"
          />
        </div>
        <div>
          <Label htmlFor="leaveSecondApprover">Leave - Second Approver</Label>
          <Input
            id="leaveSecondApprover"
            value={formData.leaveSecondApprover || ''}
            onChange={(e) => handleInputChange('leaveSecondApprover', e.target.value)}
            placeholder="Enter second approver for leave requests"
          />
        </div>
        <div>
          <Label htmlFor="claimsFirstApprover">Claims - First Approver</Label>
          <Input
            id="claimsFirstApprover"
            value={formData.claimsFirstApprover || ''}
            onChange={(e) => handleInputChange('claimsFirstApprover', e.target.value)}
            placeholder="Enter first approver for claims"
          />
        </div>
        <div>
          <Label htmlFor="claimsSecondApprover">Claims - Second Approver</Label>
          <Input
            id="claimsSecondApprover"
            value={formData.claimsSecondApprover || ''}
            onChange={(e) => handleInputChange('claimsSecondApprover', e.target.value)}
            placeholder="Enter second approver for claims"
          />
        </div>
        <div>
          <Label htmlFor="timeOffFirstApprover">Time Off - First Approver</Label>
          <Input
            id="timeOffFirstApprover"
            value={formData.timeOffFirstApprover || ''}
            onChange={(e) => handleInputChange('timeOffFirstApprover', e.target.value)}
            placeholder="Enter first approver for time off requests"
          />
        </div>
        <div>
          <Label htmlFor="timeOffSecondApprover">Time Off - Second Approver</Label>
          <Input
            id="timeOffSecondApprover"
            value={formData.timeOffSecondApprover || ''}
            onChange={(e) => handleInputChange('timeOffSecondApprover', e.target.value)}
            placeholder="Enter second approver for time off requests"
          />
        </div>
        <div>
          <Label htmlFor="overtimeFirstApprover">Overtime - First Approver</Label>
          <Input
            id="overtimeFirstApprover"
            value={formData.overtimeFirstApprover || ''}
            onChange={(e) => handleInputChange('overtimeFirstApprover', e.target.value)}
            placeholder="Enter first approver for overtime requests"
          />
        </div>
        <div>
          <Label htmlFor="overtimeSecondApprover">Overtime - Second Approver</Label>
          <Input
            id="overtimeSecondApprover"
            value={formData.overtimeSecondApprover || ''}
            onChange={(e) => handleInputChange('overtimeSecondApprover', e.target.value)}
            placeholder="Enter second approver for overtime requests"
          />
        </div>
      </div>
    </div>
  );
};
