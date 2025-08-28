
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegistrationFormData } from "@/types/employee-registration";
import { Info, AlertCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { COUNTRIES, MALAYSIAN_RACES, MALAYSIAN_RELIGIONS, GENDER_OPTIONS } from "../constants/malaysianData";

interface StepProps {
  formData: RegistrationFormData;
  updateFormData: (updates: Partial<RegistrationFormData>) => void;
  isInviteFlow: boolean;
}

export const Step1_BasicInfo = ({ formData, updateFormData, isInviteFlow }: StepProps) => {

  // Check if email and name are pre-filled (from invitation token)
  const isEmailPrefilled = !!formData?.email;
  const isNamePrefilled = !!formData?.fullName;
  
  const handleMalaysianResidentChange = (isMalaysian: boolean) => {
    updateFormData({ 
      isMalaysianResident: isMalaysian,
      nationality: isMalaysian ? "Malaysia" : "",
      icNumber: isMalaysian ? "" : formData.icNumber,
      passportNumber: isMalaysian ? formData.passportNumber : "",
      passportExpiryDate: isMalaysian ? formData.passportExpiryDate : ""
    });
  };

  const handleICNumberChange = (icNumber: string) => {
    updateFormData({ icNumber });
    
    // Auto-fill birthdate from IC number if it's a valid format
    if (icNumber && icNumber.length >= 6) {
      const datePart = icNumber.substring(0, 6);
      if (/^\d{6}$/.test(datePart)) {
        const year = parseInt(datePart.substring(0, 2));
        const month = parseInt(datePart.substring(2, 4));
        const day = parseInt(datePart.substring(4, 6));
        
        // Convert 2-digit year to 4-digit year (assuming 19xx for years 00-99)
        const fullYear = year <= 99 ? 1900 + year : year;
        
        // Validate date components
        if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
          const dateString = `${fullYear}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
          updateFormData({ dateOfBirth: dateString });
        }
      }
    }
    
    // Auto-fill gender from the last digit of IC number
    if (icNumber && icNumber.length >= 12) {
      const lastDigit = parseInt(icNumber.charAt(icNumber.length - 1));
      if (!isNaN(lastDigit)) {
        const gender = lastDigit % 2 === 1 ? "Male" : "Female";
        updateFormData({ gender });
      }
    }
  };

  return (
    <div className="space-y-6">

      {/* Malaysian Resident Toggle - Moved to top */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Residency Status</h3>
        
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Switch
              id="isMalaysianResident"
              checked={formData.isMalaysianResident}
              onCheckedChange={handleMalaysianResidentChange}
            />
            <Label htmlFor="isMalaysianResident">Are you a Malaysian/Permanent Resident? *</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="isDisabled"
              checked={formData.isDisabled}
              onCheckedChange={(checked) => updateFormData({ isDisabled: checked })}
            />
            <Label htmlFor="isDisabled">Are you a disabled individual?</Label>
          </div>
          
          <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <Info className="w-4 h-4 text-blue-600" />
            <span className="text-sm text-blue-700">
              {formData.isMalaysianResident 
                ? "You will need to provide your IC number. Birthdate and gender will be auto-filled from your IC number."
                : "You will need to provide your passport number and expiry date."
              }
            </span>
          </div>
        </div>
      </div>

      {/* Basic Information Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Basic Information</h3>
        
        {isNamePrefilled && (
          <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <Info className="w-4 h-4 text-blue-600" />
            <span className="text-sm text-blue-700">
              Your name has been pre-filled from your invitation. This information cannot be changed.
            </span>
          </div>
        )}
        
        <div>
          <Label htmlFor="fullName">Full Name *</Label>
          <Input
            id="fullName"
            value={formData.fullName}
            onChange={(e) => updateFormData({ fullName: e.target.value })}
            placeholder="Enter your full name as per IC/Passport"
            required
            disabled={isNamePrefilled}
            className={isNamePrefilled ? "bg-gray-50 cursor-not-allowed" : ""}
          />
          {isNamePrefilled && (
            <p className="text-xs text-gray-500 mt-1">
              This field is pre-filled and cannot be modified
            </p>
          )}
        </div>
        
        {isEmailPrefilled && (
          <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <Info className="w-4 h-4 text-blue-600" />
            <span className="text-sm text-blue-700">
              Your email address has been pre-filled from your invitation. This information cannot be changed.
            </span>
          </div>
        )}
        
        <div>
          <Label htmlFor="email">Email Address *</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => updateFormData({ email: e.target.value })}
            placeholder="Enter your email address"
            required
            disabled={isEmailPrefilled}
            className={isEmailPrefilled ? "bg-gray-50 cursor-not-allowed" : ""}
          />
          {isEmailPrefilled && (
            <p className="text-xs text-gray-500 mt-1">
              This field is pre-filled and cannot be modified
            </p>
          )}
        </div>
        
        <div>
          <Label htmlFor="phone">Phone Number *</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => updateFormData({ phone: e.target.value })}
            placeholder="Enter your phone number (e.g., 012-345-6789)"
            required
          />
        </div>
      </div>

      {/* Identity & Nationality Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Identity & Nationality</h3>
        
        {formData.isMalaysianResident && (
          <div className="space-y-3">
            <div>
              <Label htmlFor="icNumber">IC Number *</Label>
              <Input
                id="icNumber"
                value={formData.icNumber}
                onChange={(e) => handleICNumberChange(e.target.value)}
                placeholder="Enter your IC number (e.g., 860921-04-5087)"
                required
              />
                             <p className="text-xs text-gray-500 mt-1">
                 Format: YYMMDD-PB-XXXX (e.g., 860921-04-5087). Birthdate and gender will be auto-filled from your IC number.
               </p>
            </div>
          </div>
        )}
        
        {!formData.isMalaysianResident && (
          <div className="space-y-3">
            <div>
              <Label htmlFor="passportNumber">Passport Number *</Label>
              <Input
                id="passportNumber"
                value={formData.passportNumber}
                onChange={(e) => updateFormData({ passportNumber: e.target.value })}
                placeholder="Enter your passport number"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="passportExpiryDate">Passport Expiry Date *</Label>
              <Input
                id="passportExpiryDate"
                type="date"
                value={formData.passportExpiryDate}
                onChange={(e) => updateFormData({ passportExpiryDate: e.target.value })}
                required
              />
            </div>
          </div>
        )}

        <div>
          <Label htmlFor="dateOfBirth">Date of Birth *</Label>
          <Input
            id="dateOfBirth"
            type="date"
            value={formData.dateOfBirth}
            onChange={(e) => updateFormData({ dateOfBirth: e.target.value })}
            required
            className={formData.isMalaysianResident && formData.icNumber ? "bg-blue-50" : ""}
          />
          {formData.isMalaysianResident && formData.icNumber && (
            <p className="text-xs text-blue-600 mt-1">
              ✓ Birthdate auto-filled from IC number
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="gender">Gender *</Label>
          <Select value={formData.gender} onValueChange={(value) => updateFormData({ gender: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select your gender" />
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
          <Label htmlFor="nationality">Nationality *</Label>
          <Select value={formData.nationality} onValueChange={(value) => updateFormData({ nationality: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select your nationality" />
            </SelectTrigger>
            <SelectContent className="max-h-60">
              {COUNTRIES.map((country) => (
                <SelectItem key={country} value={country}>
                  {country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="race">Race *</Label>
          <Select value={formData.race} onValueChange={(value) => updateFormData({ race: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select your race" />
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
          <Label htmlFor="religion">Religion *</Label>
          <Select value={formData.religion} onValueChange={(value) => updateFormData({ religion: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select your religion" />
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

      {/* Validation Messages */}
      {formData.isMalaysianResident && !formData.icNumber && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span className="text-sm text-red-700">
            IC Number is required for Malaysian residents
          </span>
        </div>
      )}
      
      {!formData.isMalaysianResident && (!formData.passportNumber || !formData.passportExpiryDate) && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span className="text-sm text-red-700">
            Passport number and expiry date are required for foreign nationals
          </span>
        </div>
      )}

      {!formData.dateOfBirth && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span className="text-sm text-red-700">
            Date of birth is required
          </span>
        </div>
      )}

      {!formData.gender && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span className="text-sm text-red-700">
            Gender selection is required
          </span>
        </div>
      )}

      {!formData.nationality && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span className="text-sm text-red-700">
            Nationality selection is required
          </span>
        </div>
      )}

      {!formData.race && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span className="text-sm text-red-700">
            Race selection is required
          </span>
        </div>
      )}

      {!formData.religion && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span className="text-sm text-red-700">
            Religion selection is required
          </span>
        </div>
      )}
    </div>
  );
};
