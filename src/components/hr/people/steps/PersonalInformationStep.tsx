
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Scan } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PersonalInformationStepProps {
  formData: {
    fullName: string;
    icNumber: string;
    passportNumber: string;
    dateOfBirth: string;
    gender: string;
    race: string;
    religion: string;
    maritalStatus: string;
  };
  handleInputChange: (field: string, value: string) => void;
}

export const PersonalInformationStep = ({ formData, handleInputChange }: PersonalInformationStepProps) => {
  const { toast } = useToast();

  const handlePdfScan = () => {
    toast({
      title: "PDF Scan Feature",
      description: "PDF scanning functionality would be implemented here to auto-fill employee data.",
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Personal Information</h3>
        <Button variant="outline" onClick={handlePdfScan}>
          <Scan className="w-4 h-4 mr-2" />
          Scan PDF to Auto-fill
        </Button>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="fullName">Full Name (as per IC/Passport) *</Label>
          <Input
            id="fullName"
            value={formData.fullName}
            onChange={(e) => handleInputChange('fullName', e.target.value)}
            placeholder="Enter full name"
          />
        </div>
        <div>
          <Label htmlFor="icNumber">IC Number *</Label>
          <Input
            id="icNumber"
            value={formData.icNumber}
            onChange={(e) => handleInputChange('icNumber', e.target.value)}
            placeholder="XXXXXX-XX-XXXX"
          />
        </div>
        <div>
          <Label htmlFor="passportNumber">Passport Number (for non-citizens)</Label>
          <Input
            id="passportNumber"
            value={formData.passportNumber}
            onChange={(e) => handleInputChange('passportNumber', e.target.value)}
            placeholder="Enter passport number"
          />
        </div>
        <div>
          <Label htmlFor="dateOfBirth">Date of Birth *</Label>
          <Input
            id="dateOfBirth"
            type="date"
            value={formData.dateOfBirth}
            onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="gender">Gender *</Label>
          <Select value={formData.gender} onValueChange={(value) => handleInputChange('gender', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="race">Race *</Label>
          <Select value={formData.race} onValueChange={(value) => handleInputChange('race', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select race" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="malay">Malay</SelectItem>
              <SelectItem value="chinese">Chinese</SelectItem>
              <SelectItem value="indian">Indian</SelectItem>
              <SelectItem value="others">Others</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="religion">Religion</Label>
          <Select value={formData.religion} onValueChange={(value) => handleInputChange('religion', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select religion" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="islam">Islam</SelectItem>
              <SelectItem value="buddhism">Buddhism</SelectItem>
              <SelectItem value="christianity">Christianity</SelectItem>
              <SelectItem value="hinduism">Hinduism</SelectItem>
              <SelectItem value="others">Others</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="maritalStatus">Marital Status *</Label>
          <Select value={formData.maritalStatus} onValueChange={(value) => handleInputChange('maritalStatus', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="single">Single</SelectItem>
              <SelectItem value="married">Married</SelectItem>
              <SelectItem value="divorced">Divorced</SelectItem>
              <SelectItem value="widowed">Widowed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};
