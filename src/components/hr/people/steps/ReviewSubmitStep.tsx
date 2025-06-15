
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle, Mail } from "lucide-react";
import { EmployeeFormData } from "@/hooks/useEmployees";

interface ReviewSubmitStepProps {
  formData: EmployeeFormData;
  onEmailChange?: (email: string) => void;
}

export const ReviewSubmitStep = ({ formData, onEmailChange }: ReviewSubmitStepProps) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-4">Review & Submit</h3>
      <div className="bg-green-50 p-4 rounded-lg mb-4">
        <p className="text-sm text-green-800">
          <CheckCircle className="w-4 h-4 inline mr-2" />
          Please review all information before submitting
        </p>
      </div>

      {/* Email Input Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base flex items-center">
            <Mail className="w-4 h-4 mr-2" />
            Employee Email & Invitation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Label htmlFor="employee-email">Email Address</Label>
            <Input
              id="employee-email"
              type="email"
              value={formData.email || ""}
              onChange={(e) => onEmailChange?.(e.target.value)}
              placeholder="employee@company.com"
              className="w-full"
            />
            <p className="text-sm text-gray-600">
              An invitation email will be sent to this address to allow the employee to access the HR portal.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-2 text-sm">
              <div><strong>Name:</strong> {formData.fullName || "Not provided"}</div>
              <div><strong>IC Number:</strong> {formData.icNumber || "Not provided"}</div>
              <div><strong>Email:</strong> {formData.email || "Not provided"}</div>
              <div><strong>Phone:</strong> {formData.phone || "Not provided"}</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Employment Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-2 text-sm">
              <div><strong>Employee ID:</strong> {formData.employeeId || "Not provided"}</div>
              <div><strong>Position:</strong> {formData.jobTitle || "Not provided"}</div>
              <div><strong>Department:</strong> {formData.department || "Not provided"}</div>
              <div><strong>Start Date:</strong> {formData.startDate || "Not provided"}</div>
              <div><strong>Type:</strong> {formData.employmentType || "Not provided"}</div>
              <div><strong>Salary:</strong> RM {formData.basicSalary || "0"}</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
