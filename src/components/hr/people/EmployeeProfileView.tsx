import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { 
  User, 
  Briefcase, 
  GraduationCap, 
  Award, 
  FileText, 
  Activity, 
  Edit, 
  Trash2, 
  Plus,
  Save,
  X,
  Heart,
  Users,
  Building2,
  Phone,
  Mail,
  Calendar,
  MapPin,
  CreditCard,
  Shield,
  Banknote,
  Star,
  Clock,
  BookOpen,
  Target,
  MessageSquare,
  DollarSign,
  TrendingUp,
  Info,
  RefreshCw
} from "lucide-react";
import type { Employee } from "@/hooks/useEmployeeData";
import { useEmployeeEnhanced, type EmployeeTraining, type EmployeeWorkExperience, type EmployeeSkill, type EmployeeNote, type EmployeeActivityLog } from "@/hooks/useEmployeeEnhanced";
import { useToast } from "@/hooks/use-toast";
import { MALAYSIAN_RACES, MALAYSIAN_RELIGIONS, MALAYSIAN_STATES, MALAYSIAN_BANKS, COUNTRIES, MARITAL_STATUS_OPTIONS, GENDER_OPTIONS } from "../../employee-registration/constants/malaysianData";
import { EPFCategoryService } from "@/services/epf/epf-category-service";
import { EPFCategory, AgeGroup } from "@/types/payroll";
import { supabase } from "@/integrations/supabase/client";
import { useAllowanceTypes } from "@/hooks/useAllowanceTypes";
import { useCompanyData } from "@/hooks/useCompanyData";

interface EmployeeProfileViewProps {
  employee: Employee | null;
  isOpen: boolean;
  onClose: () => void;
  onEmployeeUpdated: () => void;
}

type NavigationSection = 'personal' | 'employment' | 'statutory' | 'documents' | 'training' | 'notes';

export const EmployeeProfileView = ({ employee, isOpen, onClose, onEmployeeUpdated }: EmployeeProfileViewProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedEmployee, setEditedEmployee] = useState<Partial<Employee>>({});
  const [training, setTraining] = useState<EmployeeTraining[]>([]);
  const [workExperience, setWorkExperience] = useState<EmployeeWorkExperience[]>([]);
  const [skills, setSkills] = useState<EmployeeSkill[]>([]);
  const [notes, setNotes] = useState<EmployeeNote[]>([]);
  const [activityLog, setActivityLog] = useState<EmployeeActivityLog[]>([]);
  const [activeSection, setActiveSection] = useState<NavigationSection>('personal');
  
     // EPF-related state
   const [epfAutoCategory, setEpfAutoCategory] = useState<{category: EPFCategory; ageGroup: AgeGroup; age: number} | null>(null);
   const [epfOverrideEnabled, setEpfOverrideEnabled] = useState(false);
   const [selectedEpfCategory, setSelectedEpfCategory] = useState<EPFCategory | ''>('');
   const [selectedEpfAgeGroup, setSelectedEpfAgeGroup] = useState<AgeGroup | ''>('');
   const [isLoadingEpf, setIsLoadingEpf] = useState(false);
   const [epfOverrideType, setEpfOverrideType] = useState<'category' | 'custom'>('category');
   const [customEmployerPercentage, setCustomEmployerPercentage] = useState<number>(0);
   const [customEmployeePercentage, setCustomEmployeePercentage] = useState<number>(0);

  const {
    isLoading,
    updateEmployee,
    deleteEmployee,
    addTraining,
    addWorkExperience,
    addSkill,
    addNote,
    fetchEmployeeTraining,
    fetchEmployeeWorkExperience,
    fetchEmployeeSkills,
    fetchEmployeeNotes,
    fetchEmployeeActivityLog,
  } = useEmployeeEnhanced();
  const { toast } = useToast();
  const { currentCompany } = useCompanyData();
  const { allowanceTypes } = useAllowanceTypes(currentCompany?.id || null);

  useEffect(() => {
    if (employee) {
      setEditedEmployee(employee);
      loadEmployeeData(employee.id);
      
      // Load EPF data if nationality and date of birth are available
      if (employee.nationality && employee.date_of_birth) {
        loadEpfData();
      }
      
             // Set EPF override values
       setEpfOverrideEnabled(employee.epf_category_override || false);
       setSelectedEpfCategory((employee.epf_category as EPFCategory) || '');
       setSelectedEpfAgeGroup((employee.epf_age_group as AgeGroup) || '');
       
       // Set custom percentage values (using local state for now)
       setCustomEmployerPercentage(0);
       setCustomEmployeePercentage(0);
    }
  }, [employee]);

  const loadEmployeeData = async (employeeId: string) => {
    const [trainingData, experienceData, skillsData, notesData, activityData] = await Promise.all([
      fetchEmployeeTraining(employeeId),
      fetchEmployeeWorkExperience(employeeId),
      fetchEmployeeSkills(employeeId),
      fetchEmployeeNotes(employeeId),
      fetchEmployeeActivityLog(employeeId),
    ]);

    setTraining(trainingData);
    setWorkExperience(experienceData);
    setSkills(skillsData);
    setNotes(notesData);
    setActivityLog(activityData);
  };

  const loadEpfData = async () => {
    if (!employee?.nationality || !employee?.date_of_birth) return;
    
    try {
      setIsLoadingEpf(true);
      const autoDetermined = EPFCategoryService.determineEmployeeCategory(
        employee.nationality, 
        employee.date_of_birth
      );
      setEpfAutoCategory(autoDetermined);
    } catch (error) {
      console.error('Error loading EPF data:', error);
    } finally {
      setIsLoadingEpf(false);
    }
  };

     const handleEpfOverrideSave = async () => {
     if (!employee) return;
     
     try {
       let updateData: any = {
         epf_category_override: epfOverrideEnabled,
         updated_at: new Date().toISOString()
       };

       if (epfOverrideEnabled) {
         if (epfOverrideType === 'category') {
           updateData.epf_category = selectedEpfCategory || null;
           updateData.epf_age_group = selectedEpfAgeGroup || null;
           updateData.epf_employer_rate = null;
           updateData.epf_employee_rate = null;
         } else {
           updateData.epf_category = null;
           updateData.epf_age_group = null;
           // Note: Custom percentages are stored in local state only for now
           // Database fields for these would need to be added in a future migration
         }
       } else {
         // Reset all EPF override fields when disabled
         updateData.epf_category = null;
         updateData.epf_age_group = null;
         // Note: Custom percentages are stored in local state only
       }

       const { error } = await supabase
         .from('employees')
         .update(updateData)
         .eq('id', employee.id);

       if (error) throw error;

       toast({
         title: "Success",
         description: `EPF ${epfOverrideType === 'category' ? 'category' : 'percentage'} settings saved successfully`,
       });
       
       // Refresh employee data
       onEmployeeUpdated();
     } catch (error) {
       console.error('Error saving EPF override settings:', error);
       toast({
         title: "Error",
         description: "Failed to save EPF settings",
         variant: "destructive",
       });
     }
   };

  const getCategoryDisplay = (category: EPFCategory, ageGroup: AgeGroup) => {
    const categoryLabels: Record<EPFCategory, string> = {
      'malaysian': 'Malaysian',
      'non_malaysian_pr': 'Permanent Resident',
      'non_malaysian_registered_before_1998': 'Non-Malaysian (EPF reg. before 1 Aug 1998)',
      'non_malaysian_registered_after_1998': 'Non-Malaysian (EPF reg. from 1 Aug 1998)'
    };
    
    const ageLabels: Record<AgeGroup, string> = {
      'below_60': 'Below 60 years',
      'above_60': '60+ years'
    };
    
    return `${categoryLabels[category]} - ${ageLabels[ageGroup]}`;
  };

  const getEPFTableCategory = (category: EPFCategory, ageGroup: AgeGroup) => {
    if ((category === 'malaysian' || category === 'non_malaysian_pr' || category === 'non_malaysian_registered_before_1998') && ageGroup === 'below_60') {
      return 'A';
    } else if (category === 'non_malaysian_registered_after_1998' && ageGroup === 'below_60') {
      return 'B';
    } else if ((category === 'non_malaysian_pr' || category === 'non_malaysian_registered_before_1998') && ageGroup === 'above_60') {
      return 'C';
    } else if (category === 'non_malaysian_registered_after_1998' && ageGroup === 'above_60') {
      return 'D';
    } else if (category === 'malaysian' && ageGroup === 'above_60') {
      return 'E';
    }
    return 'Unknown';
  };

  const handleSave = async () => {
    if (!employee) return;

    const result = await updateEmployee(employee.id, editedEmployee);
    if (result.success) {
      setIsEditing(false);
      onEmployeeUpdated();
      loadEmployeeData(employee.id);
      toast({
        title: "Success",
        description: "Employee information updated successfully",
      });
    }
  };

  const handleDelete = async () => {
    if (!employee) return;

    const result = await deleteEmployee(employee.id);
    if (result.success) {
      onClose();
      onEmployeeUpdated();
    }
  };

  const calculateTimeInCompany = () => {
    if (!employee?.start_date) return "N/A";
    const startDate = new Date(employee.start_date);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);
    
    if (years > 0) {
      return `${years} year${years > 1 ? 's' : ''} ${months > 0 ? `${months} month${months > 1 ? 's' : ''}` : ''}`;
    }
    return `${months} month${months > 1 ? 's' : ''}`;
  };

  const navigationItems = [
    { id: 'personal', label: 'Personal Details', icon: User, description: 'Basic information and MTD-related details' },
    { id: 'employment', label: 'Employment & Salary', icon: Briefcase, description: 'Job details and salary information' },
    { id: 'statutory', label: 'Statutory Details', icon: Shield, description: 'EPF, SOCSO, tax, and statutory settings' },
    { id: 'documents', label: 'Documents', icon: FileText, description: 'Files and attachments' },
    { id: 'training', label: 'Training & Skills', icon: GraduationCap, description: 'Development and competencies' },
    { id: 'notes', label: 'Notes & Activity', icon: MessageSquare, description: 'HR notes and activity log' },
  ];

  if (!employee) return null;

  const renderPersonalSection = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Basic Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                value={editedEmployee.full_name || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, full_name: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="employee_id">Employee ID</Label>
              <Input
                id="employee_id"
                value={editedEmployee.employee_id || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, employee_id: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={editedEmployee.email || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, email: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={editedEmployee.phone || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, phone: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="date_of_birth">Date of Birth</Label>
              <Input
                id="date_of_birth"
                type="date"
                value={editedEmployee.date_of_birth || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, date_of_birth: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="gender">Gender</Label>
              <Select 
                value={editedEmployee.gender || ''} 
                onValueChange={(value) => setEditedEmployee({...editedEmployee, gender: value})}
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
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Identity & Nationality</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="ic_number">IC Number</Label>
              <Input
                id="ic_number"
                value={editedEmployee.ic_number || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, ic_number: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="passport_number">Passport Number</Label>
              <Input
                id="passport_number"
                value={editedEmployee.passport_number || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, passport_number: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="nationality">Nationality</Label>
              <Select 
                value={editedEmployee.nationality || ''} 
                onValueChange={(value) => setEditedEmployee({...editedEmployee, nationality: value})}
                disabled={!isEditing}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select nationality" />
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
              <Label htmlFor="race">Race</Label>
              <Select 
                value={editedEmployee.race || ''} 
                onValueChange={(value) => setEditedEmployee({...editedEmployee, race: value})}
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
                value={editedEmployee.religion || ''} 
                onValueChange={(value) => setEditedEmployee({...editedEmployee, religion: value})}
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">MTD-Related Personal Information</CardTitle>
          <CardDescription>Information that affects Monthly Tax Deduction calculations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="marital_status">Marital Status</Label>
              <Select 
                value={editedEmployee.marital_status || ''} 
                onValueChange={(value) => setEditedEmployee({...editedEmployee, marital_status: value})}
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
              <Label htmlFor="number_of_children">Total Children Under 18</Label>
              <Input
                id="number_of_children"
                type="number"
                min="0"
                value={editedEmployee.number_of_children || 0}
                onChange={(e) => setEditedEmployee({...editedEmployee, number_of_children: parseInt(e.target.value) || 0})}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="children_studying_8k">Children Under 18 Receiving Higher Education</Label>
              <Input
                id="children_studying_8k"
                type="number"
                min="0"
                value={editedEmployee.children_studying_8k || 0}
                onChange={(e) => setEditedEmployee({...editedEmployee, children_studying_8k: parseInt(e.target.value) || 0})}
                disabled={!isEditing}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="spouse_is_working"
                checked={editedEmployee.spouse_is_working || false}
                onCheckedChange={(checked) => setEditedEmployee({...editedEmployee, spouse_is_working: checked})}
                disabled={!isEditing}
              />
              <Label htmlFor="spouse_is_working">Spouse Working</Label>
            </div>
                          <div className="flex items-center space-x-2">
                <Switch
                  id="spouse_is_disabled"
                  checked={editedEmployee.spouse_is_disabled || false}
                  onCheckedChange={(checked) => setEditedEmployee({...editedEmployee, spouse_is_disabled: checked})}
                  disabled={!isEditing}
                />
                <Label htmlFor="spouse_is_disabled">Spouse Disabled</Label>
              </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="has_disabled_children"
                checked={editedEmployee.disabled_children ? editedEmployee.disabled_children > 0 : false}
                onCheckedChange={(checked) => setEditedEmployee({...editedEmployee, disabled_children: checked ? 1 : 0})}
                disabled={!isEditing}
              />
              <Label htmlFor="has_disabled_children">Has Disabled Children</Label>
            </div>
            <div>
              <Label htmlFor="disabled_children">Total Disabled Children</Label>
              <Input
                id="disabled_children"
                type="number"
                min="0"
                value={editedEmployee.disabled_children || 0}
                onChange={(e) => setEditedEmployee({...editedEmployee, disabled_children: parseInt(e.target.value) || 0})}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="disabled_children_studying">Disabled Children Receiving Upper Education</Label>
              <Input
                id="disabled_children_studying"
                type="number"
                min="0"
                value={editedEmployee.disabled_children_studying || 0}
                onChange={(e) => setEditedEmployee({...editedEmployee, disabled_children_studying: parseInt(e.target.value) || 0})}
                disabled={!isEditing}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Address Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                value={editedEmployee.address || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, address: e.target.value})}
                disabled={!isEditing}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={editedEmployee.city || ''}
                  onChange={(e) => setEditedEmployee({...editedEmployee, city: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label htmlFor="state">State</Label>
                <Select 
                  value={editedEmployee.state || ''} 
                  onValueChange={(value) => setEditedEmployee({...editedEmployee, state: value})}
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
                  value={editedEmployee.postcode || ''}
                  onChange={(e) => setEditedEmployee({...editedEmployee, postcode: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Emergency Contact</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="emergency_contact_name">Emergency Contact Name</Label>
              <Input
                id="emergency_contact_name"
                value={editedEmployee.emergency_contact_name || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, emergency_contact_name: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="emergency_contact_relation">Relationship</Label>
              <Input
                id="emergency_contact_relation"
                value={editedEmployee.emergency_contact_relation || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, emergency_contact_relation: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="emergency_contact_phone">Emergency Contact Phone</Label>
              <Input
                id="emergency_contact_phone"
                value={editedEmployee.emergency_contact_phone || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, emergency_contact_phone: e.target.value})}
                disabled={!isEditing}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderEmploymentSection = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Job Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="job_title">Job Title</Label>
              <Input
                id="job_title"
                value={editedEmployee.job_title || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, job_title: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={editedEmployee.department || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, department: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="start_date">Start Date</Label>
              <Input
                id="start_date"
                type="date"
                value={editedEmployee.start_date || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, start_date: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="employment_type">Employment Type</Label>
              <Select 
                value={editedEmployee.employment_type || ''} 
                onValueChange={(value) => setEditedEmployee({...editedEmployee, employment_type: value})}
                disabled={!isEditing}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Permanent">Permanent</SelectItem>
                  <SelectItem value="Contract">Contract</SelectItem>
                  <SelectItem value="Temporary">Temporary</SelectItem>
                  <SelectItem value="Part-time">Part-time</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="employment_status">Employment Status</Label>
              <Select 
                value={editedEmployee.employment_status || 'active'} 
                onValueChange={(value) => setEditedEmployee({...editedEmployee, employment_status: value})}
                disabled={!isEditing}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="probation">Probation</SelectItem>
                  <SelectItem value="no_user_account">No User Account</SelectItem>
                  <SelectItem value="permanent">Permanent</SelectItem>
                  <SelectItem value="retrenched">Retrenched</SelectItem>
                  <SelectItem value="resigned">Resigned</SelectItem>
                  <SelectItem value="terminated">Terminated</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="end_date">End Date</Label>
              <Input
                id="end_date"
                type="date"
                value={editedEmployee.end_date || ''}
                onChange={(e) => setEditedEmployee({...editedEmployee, end_date: e.target.value || null})}
                disabled={!isEditing}
                placeholder="Leave empty for active employees"
              />
              <p className="text-xs text-gray-500 mt-1">
                Leave empty for active employees. Set when employment ends.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

             <Card>
         <CardHeader>
           <CardTitle className="text-lg">Salary Information</CardTitle>
           <CardDescription>Basic salary and allowance details</CardDescription>
         </CardHeader>
         <CardContent>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
               <Label htmlFor="basic_salary">Basic Salary (RM)</Label>
               <Input
                 id="basic_salary"
                 type="number"
                 min="0"
                 step="0.01"
                 value={editedEmployee.basic_salary || ''}
                 onChange={(e) => setEditedEmployee({...editedEmployee, basic_salary: parseFloat(e.target.value) || 0})}
                 disabled={!isEditing}
                 placeholder="0.00"
               />
             </div>
             <div>
               <Label htmlFor="allowance_type">Type of Allowance</Label>
               {allowanceTypes.length > 0 ? (
                 <Select 
                   value={editedEmployee.allowance_type || ''} 
                   onValueChange={(value) => setEditedEmployee({...editedEmployee, allowance_type: value})}
                   disabled={!isEditing}
                 >
                   <SelectTrigger>
                     <SelectValue placeholder="Select allowance type" />
                   </SelectTrigger>
                   <SelectContent>
                     {allowanceTypes.map((type) => (
                       <SelectItem key={type.id} value={type.name}>
                         {type.name}
                       </SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
               ) : (
                 <div className="space-y-2">
                   <div className="text-sm text-gray-500 p-2 bg-gray-50 rounded border">
                     No allowance types configured. Please configure allowance types in Payroll Settings.
                   </div>
                   <p className="text-xs text-gray-400">
                     Allowance types can be configured in HR → Payroll → Settings → Allowance Types
                   </p>
                 </div>
               )}
             </div>
             <div>
               <Label htmlFor="allowances">Total Allowance Amount (RM)</Label>
               <Input
                 id="allowances"
                 type="number"
                 min="0"
                 step="0.01"
                 value={editedEmployee.allowances || ''}
                 onChange={(e) => setEditedEmployee({...editedEmployee, allowances: parseFloat(e.target.value) || 0})}
                 disabled={!isEditing}
                 placeholder="0.00"
               />
             </div>
             <div>
               <Label htmlFor="gross_salary">Gross Salary (RM)</Label>
               <Input
                 id="gross_salary"
                 type="number"
                 min="0"
                 step="0.01"
                 value={editedEmployee.basic_salary ? (editedEmployee.basic_salary + (editedEmployee.allowances || 0)) : ''}
                 disabled={true}
                 placeholder="Calculated automatically"
                 className="bg-gray-50"
               />
             </div>
           </div>
         </CardContent>
       </Card>
    </div>
  );

  const renderStatutorySection = () => {

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">EPF Category & Auto-Detection</CardTitle>
            <CardDescription>Automatic EPF category determination and manual override settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Auto-determined Category Display */}
            {epfAutoCategory && (
              <div className="space-y-3">
                <h4 className="font-medium text-sm">Auto-Determined Category:</h4>
                <div className="bg-blue-50 p-3 rounded-lg border">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{getCategoryDisplay(epfAutoCategory.category, epfAutoCategory.ageGroup)}</div>
                      <div className="text-sm text-gray-600">Age: {epfAutoCategory.age} years</div>
                    </div>
                    <Badge variant="outline">Category {getEPFTableCategory(epfAutoCategory.category, epfAutoCategory.ageGroup)}</Badge>
                  </div>
                </div>
              </div>
            )}

                         {/* Manual Override Toggle */}
             <div className="space-y-3">
               <div className="flex items-center justify-between">
                 <div>
                   <Label htmlFor="epf-override-toggle" className="text-sm font-medium">
                     Manual EPF Settings
                   </Label>
                   <p className="text-xs text-gray-500">
                     Enable to manually set EPF category or custom percentages
                   </p>
                 </div>
                 <Switch
                   id="epf-override-toggle"
                   checked={epfOverrideEnabled}
                   onCheckedChange={setEpfOverrideEnabled}
                   disabled={!isEditing}
                 />
               </div>
             </div>

                         {/* Manual Override Type Selection */}
             {epfOverrideEnabled && (
               <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
                 <div className="space-y-3">
                   <Label className="text-sm font-medium">Override Type:</Label>
                   <div className="flex space-x-4">
                     <div className="flex items-center space-x-2">
                       <input
                         type="radio"
                         id="override-category"
                         name="override-type"
                         value="category"
                         checked={epfOverrideType === 'category'}
                         onChange={(e) => setEpfOverrideType(e.target.value as 'category' | 'custom')}
                         disabled={!isEditing}
                         className="w-4 h-4 text-blue-600"
                       />
                       <Label htmlFor="override-category" className="text-sm">EPF Category & Age Group</Label>
                     </div>
                     <div className="flex items-center space-x-2">
                       <input
                         type="radio"
                         id="override-custom"
                         name="override-type"
                         value="custom"
                         checked={epfOverrideType === 'custom'}
                         onChange={(e) => setEpfOverrideType(e.target.value as 'category' | 'custom')}
                         disabled={!isEditing}
                         className="w-4 h-4 text-blue-600"
                       />
                       <Label htmlFor="override-custom" className="text-sm">Custom Percentages</Label>
                     </div>
                   </div>
                 </div>

                 {/* Category Selection */}
                 {epfOverrideType === 'category' && (
                   <div className="space-y-4">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div>
                         <Label htmlFor="epf_category">EPF Category</Label>
                         <Select 
                           value={selectedEpfCategory} 
                           onValueChange={(value) => setSelectedEpfCategory(value as EPFCategory)}
                           disabled={!isEditing}
                         >
                           <SelectTrigger>
                             <SelectValue placeholder="Select EPF category" />
                           </SelectTrigger>
                           <SelectContent>
                             <SelectItem value="malaysian">Malaysian</SelectItem>
                             <SelectItem value="non_malaysian_pr">Permanent Resident</SelectItem>
                             <SelectItem value="non_malaysian_registered_before_1998">Non-Malaysian (EPF reg. before 1 Aug 1998)</SelectItem>
                             <SelectItem value="non_malaysian_registered_after_1998">Non-Malaysian (EPF reg. from 1 Aug 1998)</SelectItem>
                           </SelectContent>
                         </Select>
                       </div>
                       <div>
                         <Label htmlFor="epf_age_group">Age Group</Label>
                         <Select 
                           value={selectedEpfAgeGroup} 
                           onValueChange={(value) => setSelectedEpfAgeGroup(value as AgeGroup)}
                           disabled={!isEditing}
                         >
                           <SelectTrigger>
                             <SelectValue placeholder="Select age group" />
                           </SelectTrigger>
                           <SelectContent>
                             <SelectItem value="below_60">Below 60 years</SelectItem>
                             <SelectItem value="above_60">60+ years</SelectItem>
                           </SelectContent>
                         </Select>
                       </div>
                     </div>
                     
                     {selectedEpfCategory && selectedEpfAgeGroup && (
                       <div className="bg-yellow-50 p-3 rounded-lg border">
                         <div className="flex items-center justify-between">
                           <div>
                             <div className="font-medium">Manual Override Category:</div>
                             <div className="text-sm text-gray-600">
                               {getCategoryDisplay(selectedEpfCategory as EPFCategory, selectedEpfAgeGroup as AgeGroup)}
                             </div>
                           </div>
                           <Badge variant="secondary">Category {getEPFTableCategory(selectedEpfCategory as EPFCategory, selectedEpfAgeGroup as AgeGroup)}</Badge>
                         </div>
                       </div>
                     )}
                   </div>
                 )}

                 {/* Custom Percentage Selection */}
                 {epfOverrideType === 'custom' && (
                   <div className="space-y-4">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div>
                         <Label htmlFor="custom_employer_percentage">Employer Contribution Rate (%)</Label>
                         <Input
                           id="custom_employer_percentage"
                           type="number"
                           min="0"
                           max="100"
                           step="0.1"
                           value={customEmployerPercentage}
                           onChange={(e) => setCustomEmployerPercentage(parseFloat(e.target.value) || 0)}
                           disabled={!isEditing}
                           placeholder="0.0"
                         />
                       </div>
                       <div>
                         <Label htmlFor="custom_employee_percentage">Employee Contribution Rate (%)</Label>
                         <Input
                           id="custom_employee_percentage"
                           type="number"
                           min="0"
                           max="100"
                           step="0.1"
                           value={customEmployeePercentage}
                           onChange={(e) => setCustomEmployeePercentage(parseFloat(e.target.value) || 0)}
                           disabled={!isEditing}
                           placeholder="0.0"
                         />
                       </div>
                     </div>
                     
                     {(customEmployerPercentage > 0 || customEmployeePercentage > 0) && (
                       <div className="bg-blue-50 p-3 rounded-lg border">
                         <div className="font-medium">Custom EPF Rates:</div>
                         <div className="text-sm text-gray-600 mt-1">
                           <div>Employer: {customEmployerPercentage}%</div>
                           <div>Employee: {customEmployeePercentage}%</div>
                           <div className="mt-2 text-xs text-gray-500">
                             Note: These rates are stored locally and will need database fields to be added for permanent storage.
                           </div>
                         </div>
                       </div>
                     )}
                   </div>
                 )}
               </div>
             )}

                         {/* Save Button for EPF Override */}
             {epfOverrideEnabled && isEditing && (
               <div className="flex justify-end">
                 <Button 
                   onClick={handleEpfOverrideSave} 
                   size="sm" 
                   disabled={
                     epfOverrideType === 'category' 
                       ? (!selectedEpfCategory || !selectedEpfAgeGroup)
                       : (customEmployerPercentage === 0 && customEmployeePercentage === 0)
                   }
                 >
                   <Save className="w-4 h-4 mr-1" />
                   Save EPF Settings
                 </Button>
               </div>
             )}
          </CardContent>
        </Card>



                 <Card>
           <CardHeader>
             <CardTitle className="text-lg">Employee Type for MTD</CardTitle>
             <CardDescription>Monthly Tax Deduction employee classification</CardDescription>
           </CardHeader>
           <CardContent>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                 <Label htmlFor="employee_category">Employee Type for MTD</Label>
                 <Select 
                   value={editedEmployee.employee_category || ''} 
                   onValueChange={(value) => setEditedEmployee({...editedEmployee, employee_category: value as any})}
                   disabled={!isEditing}
                 >
                   <SelectTrigger>
                     <SelectValue placeholder="Select MTD type" />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="RESIDENT">Resident</SelectItem>
                     <SelectItem value="REP">REP (Returning Expert Programme)</SelectItem>
                     <SelectItem value="C_SUITE">C-Suite</SelectItem>
                     <SelectItem value="KNOWLEDGE_WORKER">Knowledge Worker</SelectItem>
                   </SelectContent>
                 </Select>
               </div>
               <div className="flex items-center space-x-2">
                 <Switch
                   id="is_disabled"
                   checked={editedEmployee.is_disabled || false}
                   onCheckedChange={(checked) => setEditedEmployee({...editedEmployee, is_disabled: checked})}
                   disabled={!isEditing}
                 />
                 <Label htmlFor="is_disabled">Is Disabled</Label>
               </div>
             </div>
           </CardContent>
         </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Government Numbers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="epf_number">EPF Number</Label>
                <Input
                  id="epf_number"
                  value={editedEmployee.epf_number || ''}
                  onChange={(e) => setEditedEmployee({...editedEmployee, epf_number: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label htmlFor="socso_number">SOCSO Number</Label>
                <Input
                  id="socso_number"
                  value={editedEmployee.socso_number || ''}
                  onChange={(e) => setEditedEmployee({...editedEmployee, socso_number: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
                             <div>
                 <Label htmlFor="tax_number">Income Tax Number</Label>
                 <Input
                   id="tax_number"
                   value={editedEmployee.tax_number || ''}
                   onChange={(e) => setEditedEmployee({...editedEmployee, tax_number: e.target.value})}
                   disabled={!isEditing}
                 />
               </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Banking Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="bank_name">Bank Name</Label>
                <Select 
                  value={editedEmployee.bank_name || ''} 
                  onValueChange={(value) => setEditedEmployee({...editedEmployee, bank_name: value})}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select bank" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {MALAYSIAN_BANKS.map((bank) => (
                      <SelectItem key={bank} value={bank}>
                        {bank}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="account_number">Bank Account Number</Label>
                <Input
                  id="account_number"
                  value={editedEmployee.account_number || ''}
                  onChange={(e) => setEditedEmployee({...editedEmployee, account_number: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderDocumentsSection = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Document Management</CardTitle>
          <CardDescription>Upload and manage employee documents</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-gray-700">Available Documents</h4>
              {isEditing && (
                <Button size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-1" />
                  Upload Document
                </Button>
              )}
            </div>
            <div className="text-center py-8 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>No documents uploaded yet</p>
              <p className="text-sm">Click "Upload Document" to add files</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderTrainingSection = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Training Records</CardTitle>
          <CardDescription>Track employee training and development</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-gray-700">Training History</h4>
              {isEditing && (
                <Button size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Training
                </Button>
              )}
            </div>
            {training.length > 0 ? (
              <div className="space-y-3">
                {training.map((item, index) => (
                  <div key={index} className="p-3 border rounded-lg bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h5 className="font-medium text-gray-900">{item.course_name}</h5>
                        <p className="text-sm text-gray-600">{item.institution}</p>
                        <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                          <span>{item.start_date}</span>
                          <span>-</span>
                          <span>{item.end_date}</span>
                          <span>•</span>
                          <span>{item.duration} hours</span>
                        </div>
                      </div>
                      {isEditing && (
                        <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-800">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <GraduationCap className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No training records found</p>
                <p className="text-sm">Click "Add Training" to record new training</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Skills & Competencies</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-gray-700">Current Skills</h4>
              {isEditing && (
                <Button size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Skill
                </Button>
              )}
            </div>
            {skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, index) => (
                  <div key={index} className="flex items-center space-x-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                    <span className="text-sm font-medium">{skill.skill_name}</span>
                    <Badge variant="secondary" className="text-xs">
                      {skill.proficiency_level}
                    </Badge>
                    {isEditing && (
                      <Button size="sm" variant="ghost" className="h-4 w-4 p-0 text-blue-600 hover:text-blue-800">
                        <X className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Award className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No skills recorded</p>
                <p className="text-sm">Click "Add Skill" to add competencies</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderNotesSection = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">HR Notes & Comments</CardTitle>
          <CardDescription>Internal notes and observations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-gray-700">Notes History</h4>
              {isEditing && (
                <Button size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Note
                </Button>
              )}
            </div>
            {notes.length > 0 ? (
              <div className="space-y-3">
                {notes.map((note, index) => (
                  <div key={index} className="p-3 border rounded-lg bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="text-sm font-medium text-gray-900">{note.note_type}</span>
                          <span className="text-xs text-gray-500">•</span>
                          <span className="text-xs text-gray-500">{note.created_at}</span>
                        </div>
                        <p className="text-sm text-gray-700">{note.content}</p>
                      </div>
                      {isEditing && (
                        <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-800">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <MessageSquare className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No notes recorded</p>
                <p className="text-sm">Click "Add Note" to add HR observations</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderContent = () => {
    switch (activeSection) {
      case 'personal':
        return renderPersonalSection();
      case 'employment':
        return renderEmploymentSection();
      case 'statutory':
        return renderStatutorySection();
      case 'documents':
        return renderDocumentsSection();
      case 'training':
        return renderTrainingSection();
      case 'notes':
        return renderNotesSection();
      default:
        return renderPersonalSection();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">{employee.full_name}</h2>
                                 <div className="flex items-center space-x-4 mt-3">
                   <div className="flex items-center space-x-2 bg-blue-50 px-3 py-2 rounded-lg border border-blue-200">
                     <Clock className="w-4 h-4 text-blue-600" />
                     <span className="text-sm font-medium text-blue-800">Time: {calculateTimeInCompany()}</span>
                   </div>
                                       <div className="flex items-center space-x-2 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                      <DollarSign className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-green-800">Salary: RM {((employee.basic_salary || 0) + (employee.allowances || 0)).toFixed(2)}</span>
                    </div>
                   <div className="flex items-center space-x-2 bg-purple-50 px-3 py-2 rounded-lg border border-purple-200">
                     <TrendingUp className="w-4 h-4 text-purple-600" />
                     <span className="text-sm font-medium text-purple-800">Status: {employee.employment_type || 'Active'}</span>
                   </div>
                 </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {isEditing ? (
                <>
                  <Button onClick={handleSave} disabled={isLoading} size="sm">
                    <Save className="w-4 h-4 mr-1" />
                    Save
                  </Button>
                  <Button onClick={() => setIsEditing(false)} variant="outline" size="sm">
                    <X className="w-4 h-4 mr-1" />
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  <Button onClick={() => setIsEditing(true)} variant="outline" size="sm">
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <Button variant="destructive" size="sm" onClick={handleDelete}>
                    <Trash2 className="w-4 h-4 mr-1" />
                    Delete
                  </Button>
                </>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="flex h-[calc(90vh-120px)]">
          {/* Side Navigation */}
          <div className="w-64 border-r bg-gray-50 p-4 space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id as NavigationSection)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    activeSection === item.id
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-5 h-5" />
                    <div>
                      <div className="font-medium">{item.label}</div>
                      <div className="text-xs text-gray-500">{item.description}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {renderContent()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
