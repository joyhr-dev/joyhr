
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronRight, 
  ChevronLeft, 
  Upload, 
  FileText, 
  User, 
  Briefcase, 
  MapPin, 
  CreditCard,
  Shield,
  CheckCircle,
  Scan
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface EmployeeOnboardingProps {
  user: User;
}

const onboardingSteps = [
  { id: 1, title: "Personal Information", icon: User, description: "Basic personal details and identification" },
  { id: 2, title: "Employment Details", icon: Briefcase, description: "Position, department, and contract information" },
  { id: 3, title: "Statutory Requirements", icon: Shield, description: "EPF, SOCSO, EIS, and tax information" },
  { id: 4, title: "Contact & Emergency", icon: MapPin, description: "Address and emergency contact details" },
  { id: 5, title: "Banking & Salary", icon: CreditCard, description: "Bank account and salary information" },
  { id: 6, title: "Documents", icon: FileText, description: "Upload required documents" },
  { id: 7, title: "Review & Submit", icon: CheckCircle, description: "Review all information before submission" }
];

export const EmployeeOnboarding = ({ user }: EmployeeOnboardingProps) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Personal Information
    fullName: "",
    icNumber: "",
    passportNumber: "",
    dateOfBirth: "",
    gender: "",
    nationality: "Malaysian",
    maritalStatus: "",
    race: "",
    religion: "",
    
    // Employment Details
    employeeId: "",
    jobTitle: "",
    department: "",
    startDate: "",
    employmentType: "Permanent",
    probationPeriod: "3",
    reportingManager: "",
    workLocation: "",
    
    // Statutory Requirements
    epfNumber: "",
    socsoNumber: "",
    eisNumber: "",
    taxNumber: "",
    
    // Contact & Emergency
    address: "",
    city: "",
    state: "",
    postcode: "",
    phone: "",
    email: "",
    emergencyContactName: "",
    emergencyContactRelation: "",
    emergencyContactPhone: "",
    
    // Banking & Salary
    bankName: "",
    accountNumber: "",
    basicSalary: "",
    allowances: "",
    
    // Documents
    documents: []
  });

  const { toast } = useToast();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < onboardingSteps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handlePdfScan = () => {
    toast({
      title: "PDF Scan Feature",
      description: "PDF scanning functionality would be implemented here to auto-fill employee data.",
    });
  };

  const handleSubmit = () => {
    toast({
      title: "Employee Added Successfully",
      description: "The new employee has been added to the system and onboarding process initiated.",
    });
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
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

      case 2:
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
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4">Malaysian Statutory Requirements</h3>
            <div className="bg-blue-50 p-4 rounded-lg mb-4">
              <p className="text-sm text-blue-800">
                <Shield className="w-4 h-4 inline mr-2" />
                Required for all Malaysian employees as per Employment Act 1955
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="epfNumber">EPF Number *</Label>
                <Input
                  id="epfNumber"
                  value={formData.epfNumber}
                  onChange={(e) => handleInputChange('epfNumber', e.target.value)}
                  placeholder="Enter EPF number"
                />
              </div>
              <div>
                <Label htmlFor="socsoNumber">SOCSO Number *</Label>
                <Input
                  id="socsoNumber"
                  value={formData.socsoNumber}
                  onChange={(e) => handleInputChange('socsoNumber', e.target.value)}
                  placeholder="Enter SOCSO number"
                />
              </div>
              <div>
                <Label htmlFor="eisNumber">EIS Number</Label>
                <Input
                  id="eisNumber"
                  value={formData.eisNumber}
                  onChange={(e) => handleInputChange('eisNumber', e.target.value)}
                  placeholder="Enter EIS number"
                />
              </div>
              <div>
                <Label htmlFor="taxNumber">Income Tax Number</Label>
                <Input
                  id="taxNumber"
                  value={formData.taxNumber}
                  onChange={(e) => handleInputChange('taxNumber', e.target.value)}
                  placeholder="Enter tax file number"
                />
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4">Contact & Emergency Information</h3>
            <div className="space-y-6">
              <div>
                <h4 className="font-medium mb-3">Current Address</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="address">Street Address *</Label>
                    <Textarea
                      id="address"
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      placeholder="Enter full address"
                    />
                  </div>
                  <div>
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      placeholder="Enter city"
                    />
                  </div>
                  <div>
                    <Label htmlFor="state">State *</Label>
                    <Select value={formData.state} onValueChange={(value) => handleInputChange('state', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="selangor">Selangor</SelectItem>
                        <SelectItem value="kuala-lumpur">Kuala Lumpur</SelectItem>
                        <SelectItem value="johor">Johor</SelectItem>
                        <SelectItem value="penang">Penang</SelectItem>
                        <SelectItem value="perak">Perak</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="postcode">Postcode *</Label>
                    <Input
                      id="postcode"
                      value={formData.postcode}
                      onChange={(e) => handleInputChange('postcode', e.target.value)}
                      placeholder="Enter postcode"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="+60XX-XXXXXXX"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">Emergency Contact</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="emergencyContactName">Contact Name *</Label>
                    <Input
                      id="emergencyContactName"
                      value={formData.emergencyContactName}
                      onChange={(e) => handleInputChange('emergencyContactName', e.target.value)}
                      placeholder="Enter contact name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="emergencyContactRelation">Relationship *</Label>
                    <Select value={formData.emergencyContactRelation} onValueChange={(value) => handleInputChange('emergencyContactRelation', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select relationship" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="spouse">Spouse</SelectItem>
                        <SelectItem value="parent">Parent</SelectItem>
                        <SelectItem value="sibling">Sibling</SelectItem>
                        <SelectItem value="friend">Friend</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="emergencyContactPhone">Contact Phone *</Label>
                    <Input
                      id="emergencyContactPhone"
                      value={formData.emergencyContactPhone}
                      onChange={(e) => handleInputChange('emergencyContactPhone', e.target.value)}
                      placeholder="+60XX-XXXXXXX"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4">Banking & Salary Information</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="bankName">Bank Name *</Label>
                <Select value={formData.bankName} onValueChange={(value) => handleInputChange('bankName', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select bank" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="maybank">Maybank</SelectItem>
                    <SelectItem value="cimb">CIMB Bank</SelectItem>
                    <SelectItem value="public-bank">Public Bank</SelectItem>
                    <SelectItem value="rhb">RHB Bank</SelectItem>
                    <SelectItem value="hong-leong">Hong Leong Bank</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="accountNumber">Account Number *</Label>
                <Input
                  id="accountNumber"
                  value={formData.accountNumber}
                  onChange={(e) => handleInputChange('accountNumber', e.target.value)}
                  placeholder="Enter account number"
                />
              </div>
              <div>
                <Label htmlFor="basicSalary">Basic Salary (RM) *</Label>
                <Input
                  id="basicSalary"
                  type="number"
                  value={formData.basicSalary}
                  onChange={(e) => handleInputChange('basicSalary', e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="allowances">Allowances (RM)</Label>
                <Input
                  id="allowances"
                  type="number"
                  value={formData.allowances}
                  onChange={(e) => handleInputChange('allowances', e.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>
        );

      case 6:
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

      case 7:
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

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Employee Onboarding Process</h2>
          <Badge variant="outline">
            Step {currentStep} of {onboardingSteps.length}
          </Badge>
        </div>
        
        <div className="flex items-center space-x-2 overflow-x-auto pb-2">
          {onboardingSteps.map((step, index) => (
            <div key={step.id} className="flex items-center min-w-0">
              <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                currentStep === step.id 
                  ? 'bg-blue-100 text-blue-800' 
                  : currentStep > step.id 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-600'
              }`}>
                <step.icon className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm font-medium whitespace-nowrap">{step.title}</span>
                {currentStep > step.id && <CheckCircle className="w-4 h-4 flex-shrink-0" />}
              </div>
              {index < onboardingSteps.length - 1 && (
                <ChevronRight className="w-4 h-4 text-gray-400 mx-1 flex-shrink-0" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            {onboardingSteps[currentStep - 1]?.icon && (
              <onboardingSteps[currentStep - 1].icon className="w-5 h-5" />
            )}
            <span>{onboardingSteps[currentStep - 1]?.title}</span>
          </CardTitle>
          <CardDescription>
            {onboardingSteps[currentStep - 1]?.description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderStepContent()}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button 
          variant="outline" 
          onClick={handlePrevious}
          disabled={currentStep === 1}
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          Previous
        </Button>
        
        {currentStep === onboardingSteps.length ? (
          <Button onClick={handleSubmit}>
            <CheckCircle className="w-4 h-4 mr-2" />
            Submit & Complete Onboarding
          </Button>
        ) : (
          <Button onClick={handleNext}>
            Next
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        )}
      </div>
    </div>
  );
};
