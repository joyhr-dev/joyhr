
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";

interface ReviewSubmitStepProps {
  formData: {
    fullName: string;
    icNumber: string;
    jobTitle: string;
    department: string;
    employeeId: string;
    startDate: string;
    employmentType: string;
    basicSalary: string;
  };
}

export const ReviewSubmitStep = ({ formData }: ReviewSubmitStepProps) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-4">Review & Submit</h3>
      <div className="bg-green-50 p-4 rounded-lg mb-4">
        <p className="text-sm text-green-800">
          <CheckCircle className="w-4 h-4 inline mr-2" />
          Please review all information before submitting
        </p>
      </div>
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-2 text-sm">
              <div><strong>Name:</strong> {formData.fullName || "Not provided"}</div>
              <div><strong>IC Number:</strong> {formData.icNumber || "Not provided"}</div>
              <div><strong>Position:</strong> {formData.jobTitle || "Not provided"}</div>
              <div><strong>Department:</strong> {formData.department || "Not provided"}</div>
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
