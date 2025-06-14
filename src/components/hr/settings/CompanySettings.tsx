
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Building, 
  Users, 
  MapPin, 
  FileText, 
  Plus, 
  X, 
  Save,
  Briefcase,
  GraduationCap,
  Clock
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface CompanySettingsProps {
  user: User;
}

export const CompanySettings = ({ user }: CompanySettingsProps) => {
  const { toast } = useToast();
  
  const [companyInfo, setCompanyInfo] = useState({
    name: "TechCorp Solutions Sdn Bhd",
    registrationNumber: "201801234567",
    taxId: "C12345678",
    epfNumber: "EPF123456",
    socsoNumber: "SO123456",
    address: "Level 15, Menara TechCorp\nJalan Sultan Ismail",
    city: "Kuala Lumpur",
    state: "Kuala Lumpur",
    postcode: "50250",
    phone: "+603-2123-4567",
    email: "admin@techcorp.com.my",
    website: "www.techcorp.com.my"
  });

  const [departments, setDepartments] = useState([
    "Human Resources", "Information Technology", "Finance", 
    "Marketing", "Operations", "Sales", "Legal"
  ]);

  const [employeeTypes, setEmployeeTypes] = useState([
    "Permanent", "Contract", "Part-time", "Intern", "Consultant"
  ]);

  const [gradeLevels, setGradeLevels] = useState([
    "Executive", "Senior Executive", "Assistant Manager", 
    "Manager", "Senior Manager", "Assistant General Manager", 
    "General Manager", "Director"
  ]);

  const [workingHours, setWorkingHours] = useState({
    standardHours: "8",
    startTime: "09:00",
    endTime: "17:00",
    lunchBreak: "60",
    workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
  });

  const [leaveTypes, setLeaveTypes] = useState([
    "Annual Leave", "Medical Leave", "Emergency Leave", 
    "Maternity Leave", "Paternity Leave", "Compassionate Leave"
  ]);

  const [newDepartment, setNewDepartment] = useState("");
  const [newEmployeeType, setNewEmployeeType] = useState("");
  const [newGradeLevel, setNewGradeLevel] = useState("");
  const [newLeaveType, setNewLeaveType] = useState("");

  const addItem = (item: string, list: string[], setList: Function, setNew: Function) => {
    if (item.trim() && !list.includes(item.trim())) {
      setList([...list, item.trim()]);
      setNew("");
      toast({
        title: "Added Successfully",
        description: `${item} has been added to the list.`,
      });
    }
  };

  const removeItem = (item: string, list: string[], setList: Function) => {
    setList(list.filter(i => i !== item));
    toast({
      title: "Removed",
      description: `${item} has been removed.`,
    });
  };

  const handleSaveCompanyInfo = () => {
    toast({
      title: "Company Information Updated",
      description: "Company details have been saved successfully.",
    });
  };

  const handleSaveGlobalSettings = () => {
    toast({
      title: "Global Settings Updated",
      description: "All global settings have been saved successfully.",
    });
  };

  const renderManageableList = (
    title: string, 
    icon: any, 
    list: string[], 
    setList: Function, 
    newValue: string, 
    setNewValue: Function
  ) => {
    const Icon = icon;
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Icon className="w-5 h-5" />
            <span>{title}</span>
          </CardTitle>
          <CardDescription>Manage {title.toLowerCase()} for your organization</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-2">
            <Input
              placeholder={`Add new ${title.toLowerCase().slice(0, -1)}`}
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addItem(newValue, list, setList, setNewValue)}
            />
            <Button 
              onClick={() => addItem(newValue, list, setList, setNewValue)}
              size="icon"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {list.map((item) => (
              <Badge key={item} variant="secondary" className="flex items-center space-x-1">
                <span>{item}</span>
                <button 
                  onClick={() => removeItem(item, list, setList)}
                  className="ml-1 hover:text-red-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Company Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Building className="w-5 h-5 text-blue-600" />
            <span>Company Information</span>
          </CardTitle>
          <CardDescription>Manage your company's basic information and registration details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company-name">Company Name</Label>
              <Input
                id="company-name"
                value={companyInfo.name}
                onChange={(e) => setCompanyInfo({...companyInfo, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="registration-number">Registration Number</Label>
              <Input
                id="registration-number"
                value={companyInfo.registrationNumber}
                onChange={(e) => setCompanyInfo({...companyInfo, registrationNumber: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tax-id">Tax Identification Number</Label>
              <Input
                id="tax-id"
                value={companyInfo.taxId}
                onChange={(e) => setCompanyInfo({...companyInfo, taxId: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="epf-number">EPF Employer Number</Label>
              <Input
                id="epf-number"
                value={companyInfo.epfNumber}
                onChange={(e) => setCompanyInfo({...companyInfo, epfNumber: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="socso-number">SOCSO Employer Number</Label>
              <Input
                id="socso-number"
                value={companyInfo.socsoNumber}
                onChange={(e) => setCompanyInfo({...companyInfo, socsoNumber: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={companyInfo.phone}
                onChange={(e) => setCompanyInfo({...companyInfo, phone: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={companyInfo.email}
                onChange={(e) => setCompanyInfo({...companyInfo, email: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                value={companyInfo.website}
                onChange={(e) => setCompanyInfo({...companyInfo, website: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Textarea
              id="address"
              value={companyInfo.address}
              onChange={(e) => setCompanyInfo({...companyInfo, address: e.target.value})}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={companyInfo.city}
                onChange={(e) => setCompanyInfo({...companyInfo, city: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                value={companyInfo.state}
                onChange={(e) => setCompanyInfo({...companyInfo, state: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="postcode">Postcode</Label>
              <Input
                id="postcode"
                value={companyInfo.postcode}
                onChange={(e) => setCompanyInfo({...companyInfo, postcode: e.target.value})}
              />
            </div>
          </div>

          <Button onClick={handleSaveCompanyInfo} className="w-full md:w-auto">
            <Save className="w-4 h-4 mr-2" />
            Save Company Information
          </Button>
        </CardContent>
      </Card>

      {/* Working Hours Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-green-600" />
            <span>Working Hours & Schedule</span>
          </CardTitle>
          <CardDescription>Configure standard working hours and schedule</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="standard-hours">Standard Hours/Day</Label>
              <Input
                id="standard-hours"
                type="number"
                value={workingHours.standardHours}
                onChange={(e) => setWorkingHours({...workingHours, standardHours: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="start-time">Start Time</Label>
              <Input
                id="start-time"
                type="time"
                value={workingHours.startTime}
                onChange={(e) => setWorkingHours({...workingHours, startTime: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-time">End Time</Label>
              <Input
                id="end-time"
                type="time"
                value={workingHours.endTime}
                onChange={(e) => setWorkingHours({...workingHours, endTime: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lunch-break">Lunch Break (minutes)</Label>
              <Input
                id="lunch-break"
                type="number"
                value={workingHours.lunchBreak}
                onChange={(e) => setWorkingHours({...workingHours, lunchBreak: e.target.value})}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Global Settings */}
      <div className="grid md:grid-cols-2 gap-6">
        {renderManageableList(
          "Departments", 
          Building, 
          departments, 
          setDepartments, 
          newDepartment, 
          setNewDepartment
        )}

        {renderManageableList(
          "Employee Types", 
          Users, 
          employeeTypes, 
          setEmployeeTypes, 
          newEmployeeType, 
          setNewEmployeeType
        )}

        {renderManageableList(
          "Grade Levels", 
          GraduationCap, 
          gradeLevels, 
          setGradeLevels, 
          newGradeLevel, 
          setNewGradeLevel
        )}

        {renderManageableList(
          "Leave Types", 
          Briefcase, 
          leaveTypes, 
          setLeaveTypes, 
          newLeaveType, 
          setNewLeaveType
        )}
      </div>

      {/* Save All Settings */}
      <div className="flex justify-end space-x-4">
        <Button onClick={handleSaveGlobalSettings} className="flex items-center space-x-2">
          <Save className="w-4 h-4" />
          <span>Save All Global Settings</span>
        </Button>
      </div>
    </div>
  );
};
