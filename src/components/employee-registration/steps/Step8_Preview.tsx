import { RegistrationFormData } from "@/types/employee-registration";
import { Info, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StepProps {
  formData: RegistrationFormData;
  updateFormData: (updates: Partial<RegistrationFormData>) => void;
  isInviteFlow: boolean;
}

export const Step8_Preview = ({ formData, updateFormData, isInviteFlow }: StepProps) => {
  const formatValue = (value: any) => {
    if (value === null || value === undefined || value === "") return "Not provided";
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (typeof value === "number") return value.toString();
    return value;
  };

  const hasValue = (value: any) => {
    return value !== null && value !== undefined && value !== "";
  };

  return (
    <div className="space-y-6">
      {/* Preview Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-gray-900">Review Your Information</h2>
        <p className="text-gray-600">
          Please review all the information you've provided before submitting your registration.
        </p>
      </div>

      {/* Basic Information Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Basic Information & Identity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Full Name</label>
              <p className="text-sm text-gray-900">{formatValue(formData.fullName)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Email</label>
              <p className="text-sm text-gray-900">{formatValue(formData.email)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Phone</label>
              <p className="text-sm text-gray-900">{formatValue(formData.phone)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Date of Birth</label>
              <p className="text-sm text-gray-900">{formatValue(formData.dateOfBirth)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Gender</label>
              <p className="text-sm text-gray-900">{formatValue(formData.gender)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Nationality</label>
              <p className="text-sm text-gray-900">{formatValue(formData.nationality)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Race</label>
              <p className="text-sm text-gray-900">{formatValue(formData.race)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Religion</label>
              <p className="text-sm text-gray-900">{formatValue(formData.religion)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Residency Status</label>
              <p className="text-sm text-gray-900">
                {formData.isMalaysianResident ? "Malaysian/Permanent Resident" : "Foreign National"}
              </p>
            </div>
            {formData.isMalaysianResident ? (
              <div>
                <label className="text-sm font-medium text-gray-700">IC Number</label>
                <p className="text-sm text-gray-900">{formatValue(formData.icNumber)}</p>
              </div>
            ) : (
              <>
                <div>
                  <label className="text-sm font-medium text-gray-700">Passport Number</label>
                  <p className="text-sm text-gray-900">{formatValue(formData.passportNumber)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Passport Expiry</label>
                  <p className="text-sm text-gray-900">{formatValue(formData.passportExpiryDate)}</p>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Employment Details Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Employment Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Job Title</label>
              <p className="text-sm text-gray-900">{formatValue(formData.jobTitle)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Department</label>
              <p className="text-sm text-gray-900">{formatValue(formData.department)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Status & MTD Information Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Personal Status & MTD Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Marital Status</label>
              <p className="text-sm text-gray-900">{formatValue(formData.maritalStatus)}</p>
            </div>
            {formData.maritalStatus === "Married" && (
              <div>
                <label className="text-sm font-medium text-gray-700">Spouse Working</label>
                <p className="text-sm text-gray-900">{formatValue(formData.spouseWorking)}</p>
              </div>
            )}
            <div>
              <label className="text-sm font-medium text-gray-700">Has Children Under 18</label>
              <p className="text-sm text-gray-900">{formatValue(formData.hasChildrenUnder18)}</p>
            </div>
            {formData.hasChildrenUnder18 && (
              <>
                <div>
                  <label className="text-sm font-medium text-gray-700">Number of Children</label>
                  <p className="text-sm text-gray-900">{formatValue(formData.numberOfChildren)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Children in Higher Education</label>
                  <p className="text-sm text-gray-900">{formatValue(formData.childrenInHigherEducation)}</p>
                </div>
              </>
            )}
            <div>
              <label className="text-sm font-medium text-gray-700">Has Disabled Children</label>
              <p className="text-sm text-gray-900">{formatValue(formData.hasDisabledChildren)}</p>
            </div>
            {formData.hasDisabledChildren && (
              <div>
                <label className="text-sm font-medium text-gray-700">Disabled Children in Higher Education</label>
                <p className="text-sm text-gray-900">{formatValue(formData.disabledChildrenInHigherEducation)}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

                        {/* Statutory Information Preview */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        Statutory Information
                      </CardTitle>
                    </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">EPF Number</label>
              <p className="text-sm text-gray-900">{formatValue(formData.epfNumber)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">SOCSO Number</label>
              <p className="text-sm text-gray-900">{formatValue(formData.socsoNumber)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Income Tax Number</label>
              <p className="text-sm text-gray-900">{formatValue(formData.incomeTaxNumber)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Is Disabled</label>
              <p className="text-sm text-gray-900">{formatValue(formData.isDisabled)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Banking Information Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Banking Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Bank Name</label>
              <p className="text-sm text-gray-900">{formatValue(formData.bankName)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Account Number</label>
              <p className="text-sm text-gray-900">{formatValue(formData.bankAccountNumber)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Address Information Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Address Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-gray-700">Address</label>
              <p className="text-sm text-gray-900">{formatValue(formData.address)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">City</label>
              <p className="text-sm text-gray-900">{formatValue(formData.city)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">State</label>
              <p className="text-sm text-gray-900">{formatValue(formData.state)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Postcode</label>
              <p className="text-sm text-gray-900">{formatValue(formData.postcode)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emergency Contact Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Emergency Contact
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Contact Name</label>
              <p className="text-sm text-gray-900">{formatValue(formData.emergencyContactName)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Relationship</label>
              <p className="text-sm text-gray-900">{formatValue(formData.emergencyContactRelation)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Phone Number</label>
              <p className="text-sm text-gray-900">{formatValue(formData.emergencyContactPhone)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      
    </div>
  );
};
