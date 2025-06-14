
import { Label } from "@/components/ui/label";
import { Upload, FileText } from "lucide-react";
import { EmployeeFormData } from "@/hooks/useEmployees";

interface DocumentsStepProps {
  formData: EmployeeFormData;
  updateFormData: (updates: Partial<EmployeeFormData>) => void;
}

export const DocumentsStep = ({ formData, updateFormData }: DocumentsStepProps) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-4">Required Documents</h3>
      <div className="bg-yellow-50 p-4 rounded-lg mb-4">
        <p className="text-sm text-yellow-800">
          <FileText className="w-4 h-4 inline mr-2" />
          Please upload clear copies of all required documents
        </p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <Label>IC/Passport Copy *</Label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Click to upload or drag and drop</p>
          </div>
        </div>
        <div className="space-y-3">
          <Label>Resume/CV *</Label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Click to upload or drag and drop</p>
          </div>
        </div>
        <div className="space-y-3">
          <Label>Educational Certificates</Label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Click to upload or drag and drop</p>
          </div>
        </div>
        <div className="space-y-3">
          <Label>Bank Statement</Label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Click to upload or drag and drop</p>
          </div>
        </div>
      </div>
    </div>
  );
};
