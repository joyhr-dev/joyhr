import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegistrationFormData } from "@/types/employee-registration";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Info, Phone, User } from "lucide-react";

interface StepProps {
  formData: RegistrationFormData;
  updateFormData: (updates: Partial<RegistrationFormData>) => void;
  isInviteFlow: boolean;
}

export const Step7_EmergencyContact = ({ formData, updateFormData, isInviteFlow }: StepProps) => {
  const relationshipOptions = [
    "Spouse",
    "Parent",
    "Sibling",
    "Child",
    "Friend",
    "Relative",
    "Other"
  ];

  return (
    <div className="space-y-6">
      {/* Emergency Contact Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Emergency Contact</h3>
        
        <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <Info className="w-4 h-4 text-blue-600" />
          <span className="text-sm text-blue-700">
            Please provide contact information for someone we can reach in case of emergency.
          </span>
        </div>

        <div>
          <Label htmlFor="emergencyContactName">Emergency Contact Name *</Label>
          <div className="relative">
            <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="emergencyContactName"
              value={formData.emergencyContactName}
              onChange={(e) => updateFormData({ emergencyContactName: e.target.value })}
              placeholder="Enter emergency contact's full name"
              className="pl-10"
              required
            />
          </div>
        </div>

        <div>
          <Label htmlFor="emergencyContactRelation">Relationship to You *</Label>
          <Select value={formData.emergencyContactRelation} onValueChange={(value) => updateFormData({ emergencyContactRelation: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select relationship" />
            </SelectTrigger>
            <SelectContent>
              {relationshipOptions.map((relation) => (
                <SelectItem key={relation} value={relation}>
                  {relation}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="emergencyContactPhone">Emergency Contact Phone *</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="emergencyContactPhone"
              value={formData.emergencyContactPhone}
              onChange={(e) => updateFormData({ emergencyContactPhone: e.target.value })}
              placeholder="Enter emergency contact's phone number"
              className="pl-10"
              required
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Please ensure this number is always reachable
          </p>
        </div>
      </div>

      {/* Additional Information */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <Info className="w-4 h-4 text-yellow-600" />
          <span className="text-sm text-yellow-700">
            <strong>Important:</strong> Please inform your emergency contact that they may be contacted by our HR team in case of emergency.
          </span>
        </div>
      </div>
    </div>
  );
};

