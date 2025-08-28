import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Save, Eye } from "lucide-react";
import type { EmployeeRegistrationApplication } from "@/hooks/useEmployeeRegistrationApplications";
import { MALAYSIAN_RACES, MALAYSIAN_RELIGIONS, MALAYSIAN_STATES, MALAYSIAN_BANKS, COUNTRIES, MARITAL_STATUS_OPTIONS, GENDER_OPTIONS } from "../../employee-registration/constants/malaysianData";

interface EmployeeRegistrationEditViewProps {
  application: EmployeeRegistrationApplication;
  onSave: (updates: Partial<EmployeeRegistrationApplication>) => Promise<boolean>;
  onApprove: (application: EmployeeRegistrationApplication) => void;
  onReject: (application: EmployeeRegistrationApplication) => void;
  actionLoading: string | null;
  onClose: () => void;
}

export const EmployeeRegistrationEditView = ({
  application,
  onSave,
  onApprove,
  onReject,
  actionLoading,
  onClose
}: EmployeeRegistrationEditViewProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState<EmployeeRegistrationApplication>(application);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const success = await onSave(editedData);
      if (success) {
        setIsEditing(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditedData(application);
    setIsEditing(false);
  };

  const updateField = (field: string, value: any) => {
    setEditedData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const updateApplicationData = (field: string, value: any) => {
    setEditedData(prev => ({
      ...prev,
      application_data: {
        ...prev.application_data,
        [field]: value
      }
    }));
  };

  const renderBasicInfo = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="fullName">Full Name *</Label>
          <Input
            id="fullName"
            value={editedData.full_name}
            onChange={(e) => updateField('full_name', e.target.value)}
            disabled={!isEditing}
          />
        </div>
        <div>
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            value={editedData.email}
            onChange={(e) => updateField('email', e.target.value)}
            disabled={!isEditing}
          />
        </div>
        <div>
          <Label htmlFor="phone">Phone *</Label>
          <Input
            id="phone"
            value={editedData.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            disabled={!isEditing}
          />
        </div>
        <div>
          <Label htmlFor="dateOfBirth">Date of Birth</Label>
          <Input
            id="dateOfBirth"
            type="date"
            value={editedData.date_of_birth || ''}
            onChange={(e) => updateField('date_of_birth', e.target.value)}
            disabled={!isEditing}
          />
        </div>
        <div>
          <Label htmlFor="gender">Gender</Label>
          <Select
            value={editedData.gender || ''}
            onValueChange={(value) => updateField('gender', value)}
            disabled={!isEditing}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent>
              {GENDER_OPTIONS.map((gender) => (
                <SelectItem key={gender} value={gender}>
                  {gender}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="nationality">Nationality</Label>
          <Select
            value={editedData.nationality || ''}
            onValueChange={(value) => updateField('nationality', value)}
            disabled={!isEditing}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select nationality" />
            </SelectTrigger>
            <SelectContent>
              {COUNTRIES.map((country) => (
                <SelectItem key={country} value={country}>
                  {country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="race">Race</Label>
          <Select
            value={editedData.race || ''}
            onValueChange={(value) => updateField('race', value)}
            disabled={!isEditing}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select race" />
            </SelectTrigger>
            <SelectContent>
              {MALAYSIAN_RACES.map((race) => (
                <SelectItem key={race} value={race}>
                  {race}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="religion">Religion</Label>
          <Select
            value={editedData.religion || ''}
            onValueChange={(value) => updateField('religion', value)}
            disabled={!isEditing}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select religion" />
            </SelectTrigger>
            <SelectContent>
              {MALAYSIAN_RELIGIONS.map((religion) => (
                <SelectItem key={religion} value={religion}>
                  {religion}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="icNumber">IC Number</Label>
          <Input
            id="icNumber"
            value={editedData.ic_number || ''}
            onChange={(e) => updateField('ic_number', e.target.value)}
            disabled={!isEditing}
          />
        </div>
        <div>
          <Label htmlFor="passportNumber">Passport Number</Label>
          <Input
            id="passportNumber"
            value={editedData.passport_number || ''}
            onChange={(e) => updateField('passport_number', e.target.value)}
            disabled={!isEditing}
          />
        </div>
      </div>
    </div>
  );

  const renderEmploymentDetails = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="jobTitle">Job Title</Label>
          <Input
            id="jobTitle"
            value={editedData.job_title || ''}
            onChange={(e) => updateField('job_title', e.target.value)}
            disabled={!isEditing}
          />
        </div>
        <div>
          <Label htmlFor="department">Department</Label>
          <Input
            id="department"
            value={editedData.department || ''}
            onChange={(e) => updateField('department', e.target.value)}
            disabled={!isEditing}
          />
        </div>
      </div>
    </div>
  );

  const renderPersonalStatus = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="maritalStatus">Marital Status</Label>
          <Select
            value={editedData.marital_status || ''}
            onValueChange={(value) => updateField('marital_status', value)}
            disabled={!isEditing}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select marital status" />
            </SelectTrigger>
            <SelectContent>
              {MARITAL_STATUS_OPTIONS.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="isDisabled">Is Disabled</Label>
          <div className="flex items-center space-x-2 mt-2">
            <Switch
              id="isDisabled"
              checked={editedData.application_data.isDisabled}
              onCheckedChange={(checked) => updateApplicationData('isDisabled', checked)}
              disabled={!isEditing}
            />
            <Label htmlFor="isDisabled">Disabled individual</Label>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Switch
            id="hasChildrenUnder18"
            checked={editedData.application_data.hasChildrenUnder18}
            onCheckedChange={(checked) => updateApplicationData('hasChildrenUnder18', checked)}
            disabled={!isEditing}
          />
          <Label htmlFor="hasChildrenUnder18">Has children below 18</Label>
        </div>

        {editedData.application_data.hasChildrenUnder18 && (
          <div className="ml-6 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="numberOfChildren">Number of Children</Label>
                <Input
                  id="numberOfChildren"
                  type="number"
                  value={editedData.application_data.numberOfChildren}
                  onChange={(e) => updateApplicationData('numberOfChildren', parseInt(e.target.value) || 0)}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label htmlFor="childrenInHigherEducation">Children in Higher Education</Label>
                <Input
                  id="childrenInHigherEducation"
                  type="number"
                  value={editedData.application_data.childrenInHigherEducation || 0}
                  onChange={(e) => updateApplicationData('childrenInHigherEducation', parseInt(e.target.value) || 0)}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center space-x-2">
          <Switch
            id="hasDisabledChildren"
            checked={editedData.application_data.hasDisabledChildren}
            onCheckedChange={(checked) => updateApplicationData('hasDisabledChildren', checked)}
            disabled={!isEditing}
          />
          <Label htmlFor="hasDisabledChildren">Has disabled children</Label>
        </div>

        {editedData.application_data.hasDisabledChildren && (
          <div className="ml-6 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="disabledChildrenCount">Number of Disabled Children</Label>
                <Input
                  id="disabledChildrenCount"
                  type="number"
                  value={editedData.application_data.disabledChildrenCount || 0}
                  onChange={(e) => updateApplicationData('disabledChildrenCount', parseInt(e.target.value) || 0)}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label htmlFor="disabledChildrenInHigherEducation">Disabled Children in Higher Education</Label>
                <Input
                  id="disabledChildrenInHigherEducation"
                  type="number"
                  value={editedData.application_data.disabledChildrenInHigherEducation || 0}
                  onChange={(e) => updateApplicationData('disabledChildrenInHigherEducation', parseInt(e.target.value) || 0)}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderGovernmentNumbers = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="epfNumber">EPF Number</Label>
          <Input
            id="epfNumber"
            value={editedData.application_data.epfNumber}
            onChange={(e) => updateApplicationData('epfNumber', e.target.value)}
            disabled={!isEditing}
            maxLength={9}
          />
        </div>
        <div>
          <Label htmlFor="socsoNumber">SOCSO Number</Label>
          <Input
            id="socsoNumber"
            value={editedData.application_data.socsoNumber}
            onChange={(e) => updateApplicationData('socsoNumber', e.target.value)}
            disabled={!isEditing}
            maxLength={12}
          />
        </div>
        <div>
          <Label htmlFor="incomeTaxNumber">Income Tax Number</Label>
          <Input
            id="incomeTaxNumber"
            value={editedData.application_data.incomeTaxNumber}
            onChange={(e) => updateApplicationData('incomeTaxNumber', e.target.value)}
            disabled={!isEditing}
            maxLength={20}
          />
        </div>
        <div>
          <Label htmlFor="zakatNumber">Zakat Number</Label>
          <Input
            id="zakatNumber"
            value={editedData.application_data.zakatNumber || ''}
            onChange={(e) => updateApplicationData('zakatNumber', e.target.value)}
            disabled={!isEditing}
            maxLength={20}
          />
        </div>
      </div>
    </div>
  );

  const renderBankingInfo = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="bankName">Bank Name</Label>
          <Select
            value={editedData.application_data.bankName}
            onValueChange={(value) => updateApplicationData('bankName', value)}
            disabled={!isEditing}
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
          <Label htmlFor="bankAccountNumber">Account Number</Label>
          <Input
            id="bankAccountNumber"
            value={editedData.application_data.bankAccountNumber}
            onChange={(e) => updateApplicationData('bankAccountNumber', e.target.value)}
            disabled={!isEditing}
          />
        </div>
      </div>
    </div>
  );

  const renderAddressInfo = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          value={editedData.address || ''}
          onChange={(e) => updateField('address', e.target.value)}
          disabled={!isEditing}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            value={editedData.city || ''}
            onChange={(e) => updateField('city', e.target.value)}
            disabled={!isEditing}
          />
        </div>
        <div>
          <Label htmlFor="state">State</Label>
          <Select
            value={editedData.state || ''}
            onValueChange={(value) => updateField('state', value)}
            disabled={!isEditing}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select state" />
            </SelectTrigger>
            <SelectContent>
              {MALAYSIAN_STATES.map((state) => (
                <SelectItem key={state} value={state}>
                  {state}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="postcode">Postcode</Label>
          <Input
            id="postcode"
            value={editedData.postcode || ''}
            onChange={(e) => updateField('postcode', e.target.value)}
            disabled={!isEditing}
          />
        </div>
      </div>
    </div>
  );

  const renderEmergencyContact = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="emergencyContactName">Contact Name</Label>
          <Input
            id="emergencyContactName"
            value={editedData.emergency_contact_name || ''}
            onChange={(e) => updateField('emergency_contact_name', e.target.value)}
            disabled={!isEditing}
          />
        </div>
        <div>
          <Label htmlFor="emergencyContactRelation">Relationship</Label>
          <Input
            id="emergencyContactRelation"
            value={editedData.emergency_contact_relation || ''}
            onChange={(e) => updateField('emergency_contact_relation', e.target.value)}
            disabled={!isEditing}
          />
        </div>
        <div>
          <Label htmlFor="emergencyContactPhone">Phone Number</Label>
          <Input
            id="emergencyContactPhone"
            value={editedData.emergency_contact_phone || ''}
            onChange={(e) => updateField('emergency_contact_phone', e.target.value)}
            disabled={!isEditing}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Employee Registration Application
            </h2>
            <p className="text-gray-600">
              {application.full_name} - {application.email}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="outline">
                {application.status}
              </Badge>
              <span className="text-sm text-gray-500">
                Submitted: {new Date(application.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {!isEditing ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  Edit Details
                </Button>
                <Button
                  onClick={() => onApprove(application)}
                  disabled={actionLoading === application.id}
                  className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Approve
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => onReject(application)}
                  disabled={actionLoading === application.id}
                  className="flex items-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isSaving}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </>
            )}
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-7">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="employment">Employment</TabsTrigger>
              <TabsTrigger value="personal">Personal Status</TabsTrigger>
              <TabsTrigger value="government">Government</TabsTrigger>
              <TabsTrigger value="banking">Banking</TabsTrigger>
              <TabsTrigger value="address">Address</TabsTrigger>
              <TabsTrigger value="emergency">Emergency</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information & Identity</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderBasicInfo()}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="employment" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Employment Details</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderEmploymentDetails()}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="personal" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Status & MTD Information</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderPersonalStatus()}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="government" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Statutory Information</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderGovernmentNumbers()}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="banking" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Banking Information</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderBankingInfo()}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="address" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Address Information</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderAddressInfo()}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="emergency" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Emergency Contact</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderEmergencyContact()}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};
