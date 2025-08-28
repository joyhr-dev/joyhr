import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { type EmployeeFormData } from "@/hooks/useEmployees";
import { MALAYSIAN_RACES, MALAYSIAN_RELIGIONS, COUNTRIES, GENDER_OPTIONS } from "../../../employee-registration/constants/malaysianData";

interface BasicInformationStepProps {
  formData: EmployeeFormData;
  updateFormData: (updates: Partial<EmployeeFormData>) => void;
}

export const BasicInformationStep = ({ formData, updateFormData }: BasicInformationStepProps) => {
  const handleMalaysianResidentChange = (checked: boolean) => {
    updateFormData({
      nationality: checked ? 'Malaysian' : '',
      icNumber: checked ? '' : undefined,
      passportNumber: checked ? undefined : ''
    });
  };

  const handleICNumberChange = (value: string) => {
    updateFormData({ icNumber: value });
    
    // Auto-fill birthdate and gender from IC number
    if (value.length === 14 && value.includes('-')) {
      const icParts = value.split('-');
      if (icParts.length === 3) {
        const birthPart = icParts[0];
        const genderPart = icParts[2];
        
        // Extract birthdate (YYMMDD format)
        if (birthPart.length === 6) {
          const year = birthPart.substring(0, 2);
          const month = birthPart.substring(2, 4);
          const day = birthPart.substring(4, 6);
          
          // Determine century (assuming 00-29 is 2000s, 30-99 is 1900s)
          const fullYear = parseInt(year) <= 29 ? `20${year}` : `19${year}`;
          const dateString = `${fullYear}-${month}-${day}`;
          updateFormData({ dateOfBirth: dateString });
        }
        
        // Auto-determine gender (odd = male, even = female)
        if (genderPart.length === 4) {
          const lastDigit = parseInt(genderPart.charAt(3));
          const gender = lastDigit % 2 === 1 ? 'Male' : 'Female';
          updateFormData({ gender });
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Residency Status Section */}
      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <Switch
            id="isMalaysianResident"
            checked={formData.nationality === 'Malaysian'}
            onCheckedChange={handleMalaysianResidentChange}
          />
          <Label htmlFor="isMalaysianResident">Are you a Malaysian/Permanent Resident? *</Label>
        </div>
        
        <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm text-blue-700">
            {formData.nationality === 'Malaysian' 
              ? "You will need to provide your IC number. Birthdate and gender will be auto-filled from your IC number."
              : "You will need to provide your passport number and expiry date."
            }
          </span>
        </div>
      </div>

      {/* Basic Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="fullName">Full Name *</Label>
          <Input
            id="fullName"
            value={formData.fullName}
            onChange={(e) => updateFormData({ fullName: e.target.value })}
            placeholder="Enter your full name"
          />
        </div>
        <div>
          <Label htmlFor="email">Email Address *</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => updateFormData({ email: e.target.value })}
            placeholder="Enter your email address"
          />
        </div>
        <div>
          <Label htmlFor="phone">Phone Number *</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => updateFormData({ phone: e.target.value })}
            placeholder="Enter your phone number"
          />
        </div>
        <div>
          <Label htmlFor="nationality">Nationality</Label>
          <Select
            value={formData.nationality || ''}
            onValueChange={(value) => updateFormData({ nationality: value })}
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

      {/* Identity Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="icNumber">IC Number</Label>
          <Input
            id="icNumber"
            value={formData.icNumber || ''}
            onChange={(e) => handleICNumberChange(e.target.value)}
            placeholder="e.g., 860921-04-5087"
            disabled={formData.nationality !== 'Malaysian'}
          />
          <p className="text-xs text-gray-500 mt-1">
            Format: YYMMDD-XX-XXXX (birthdate and gender will be auto-filled)
          </p>
        </div>
        <div>
          <Label htmlFor="passportNumber">Passport Number</Label>
          <Input
            id="passportNumber"
            value={formData.passportNumber || ''}
            placeholder="Enter passport number"
            disabled={formData.nationality === 'Malaysian'}
          />
        </div>
        <div>
          <Label htmlFor="dateOfBirth">Date of Birth</Label>
          <Input
            id="dateOfBirth"
            type="date"
            value={formData.dateOfBirth || ''}
            onChange={(e) => updateFormData({ dateOfBirth: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="gender">Gender</Label>
          <Select
            value={formData.gender || ''}
            onValueChange={(value) => updateFormData({ gender: value })}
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
      </div>

      {/* Cultural Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="race">Race</Label>
          <Select
            value={formData.race || ''}
            onValueChange={(value) => updateFormData({ race: value })}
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
            value={formData.religion || ''}
            onValueChange={(value) => updateFormData({ religion: value })}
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
    </div>
  );
};
