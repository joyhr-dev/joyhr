
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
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
  Building2
} from "lucide-react";
import type { Employee } from "@/hooks/useEmployeeData";
import { useEmployeeEnhanced, type EmployeeTraining, type EmployeeWorkExperience, type EmployeeSkill, type EmployeeNote, type EmployeeActivityLog } from "@/hooks/useEmployeeEnhanced";
import { EPFCategoryOverride } from "./EPFCategoryOverride";
import { EmployeeSalaryTab } from "./EmployeeSalaryTab";
import { useToast } from "@/hooks/use-toast";

interface EmployeeDetailsModalProps {
  employee: Employee | null;
  isOpen: boolean;
  onClose: () => void;
  onEmployeeUpdated: () => void;
}

export const EmployeeDetailsModal = ({ employee, isOpen, onClose, onEmployeeUpdated }: EmployeeDetailsModalProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedEmployee, setEditedEmployee] = useState<Partial<Employee>>({});
  const [training, setTraining] = useState<EmployeeTraining[]>([]);
  const [workExperience, setWorkExperience] = useState<EmployeeWorkExperience[]>([]);
  const [skills, setSkills] = useState<EmployeeSkill[]>([]);
  const [notes, setNotes] = useState<EmployeeNote[]>([]);
  const [activityLog, setActivityLog] = useState<EmployeeActivityLog[]>([]);
  const [activeTab, setActiveTab] = useState("personal");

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

  useEffect(() => {
    if (employee) {
      setEditedEmployee(employee);
      loadEmployeeData(employee.id);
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

  const handleSave = async () => {
    if (!employee) return;

    const result = await updateEmployee(employee.id, editedEmployee);
    if (result.success) {
      setIsEditing(false);
      onEmployeeUpdated();
      loadEmployeeData(employee.id);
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

  const handleAddTraining = async (trainingData: Omit<EmployeeTraining, 'id' | 'created_at' | 'updated_at'>) => {
    const result = await addTraining(trainingData);
    if (result.success && employee) {
      loadEmployeeData(employee.id);
    }
  };

  const getEmployeeCategoryLabel = (category: string) => {
    switch (category) {
      case 'RESIDENT':
        return 'Resident';
      case 'NON_RESIDENT':
        return 'Non-Resident';
      case 'REP':
        return 'Resident Expert Program (REP)';
      case 'KNOWLEDGE_WORKER':
        return 'Knowledge Worker';
      case 'C_SUITE':
        return 'C-Suite Executive';
      default:
        return 'Resident';
    }
  };

  const getEmployeeCategoryDescription = (category: string) => {
    switch (category) {
      case 'RESIDENT':
        return 'Malaysian citizen or permanent resident - standard tax rates apply';
      case 'NON_RESIDENT':
        return 'Non-resident foreigner - higher tax rates (30% multiplier)';
      case 'REP':
        return 'Resident Expert Program participant - 15% flat tax rate';
      case 'KNOWLEDGE_WORKER':
        return 'Knowledge worker with special tax incentives - 10% flat tax rate';
      case 'C_SUITE':
        return 'C-Suite executive - 20% multiplier on tax calculations';
      default:
        return 'Standard resident tax treatment';
    }
  };

  if (!employee) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span className="flex items-center space-x-2">
              <User className="w-5 h-5" />
              <span>{employee.full_name}</span>
            </span>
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
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Employee</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete {employee.full_name}? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-8">
              <TabsTrigger value="personal">Personal</TabsTrigger>
              <TabsTrigger value="employment">Employment</TabsTrigger>
              <TabsTrigger value="status">Personal Status</TabsTrigger>
              <TabsTrigger value="salary">Salary</TabsTrigger>
              <TabsTrigger value="training">Training</TabsTrigger>
              <TabsTrigger value="experience">Experience</TabsTrigger>
              <TabsTrigger value="skills">Skills</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>

            <TabsContent value="personal" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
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
                    <Label htmlFor="ic_number">IC Number</Label>
                    <Input
                      id="ic_number"
                      value={editedEmployee.ic_number || ''}
                      onChange={(e) => setEditedEmployee({...editedEmployee, ic_number: e.target.value})}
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
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="employment" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Employment Details</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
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
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Permanent">Permanent</SelectItem>
                        <SelectItem value="Contract">Contract</SelectItem>
                        <SelectItem value="Part-time">Part-time</SelectItem>
                        <SelectItem value="Intern">Intern</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="status" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="w-5 h-5" />
                    Personal Status & Family Information
                  </CardTitle>
                  <CardDescription>
                    These settings affect MTD tax calculations and statutory deductions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="font-medium text-lg">Marital Status</h3>
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                          <Switch
                            id="is_married"
                            checked={editedEmployee.is_married || false}
                            onCheckedChange={(checked) => 
                              isEditing && setEditedEmployee({...editedEmployee, is_married: checked})
                            }
                            disabled={!isEditing}
                          />
                          <Label htmlFor="is_married" className="text-sm font-medium">
                            Married
                          </Label>
                        </div>
                        
                        {editedEmployee.is_married && (
                          <div className="ml-6 flex items-center space-x-3">
                            <Switch
                              id="spouse_is_working"
                              checked={editedEmployee.spouse_is_working || false}
                              onCheckedChange={(checked) => 
                                isEditing && setEditedEmployee({...editedEmployee, spouse_is_working: checked})
                              }
                              disabled={!isEditing}
                            />
                            <Label htmlFor="spouse_is_working" className="text-sm font-medium">
                              Spouse is working
                            </Label>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-medium text-lg">Family Information</h3>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="number_of_children" className="text-sm font-medium">
                            Number of Children
                          </Label>
                          <Input
                            id="number_of_children"
                            type="number"
                            value={editedEmployee.number_of_children || 0}
                            onChange={(e) => 
                              isEditing && setEditedEmployee({
                                ...editedEmployee, 
                                number_of_children: parseInt(e.target.value) || 0
                              })
                            }
                            disabled={!isEditing}
                            min="0"
                            max="20"
                            className="w-full"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="font-medium text-lg">Disability Status</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center space-x-3">
                        <Switch
                          id="is_disabled"
                          checked={editedEmployee.is_disabled || false}
                          onCheckedChange={(checked) => 
                            isEditing && setEditedEmployee({...editedEmployee, is_disabled: checked})
                          }
                          disabled={!isEditing}
                        />
                        <div>
                          <Label htmlFor="is_disabled" className="text-sm font-medium">
                            Employee is disabled
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            Additional RM7,000 tax relief
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Switch
                          id="spouse_is_disabled"
                          checked={editedEmployee.spouse_is_disabled || false}
                          onCheckedChange={(checked) => 
                            isEditing && setEditedEmployee({...editedEmployee, spouse_is_disabled: checked})
                          }
                          disabled={!isEditing || !editedEmployee.is_married}
                        />
                        <div>
                          <Label htmlFor="spouse_is_disabled" className="text-sm font-medium">
                            Spouse is disabled
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            Additional RM6,000 tax relief
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="font-medium text-lg flex items-center gap-2">
                      <Building2 className="w-5 h-5" />
                      Employee Category
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="employee_category" className="text-sm font-medium">
                          Tax Category
                        </Label>
                        <Select 
                          value={editedEmployee.employee_category || 'RESIDENT'} 
                          onValueChange={(value) => 
                            isEditing && setEditedEmployee({
                              ...editedEmployee, 
                              employee_category: value as 'RESIDENT' | 'NON_RESIDENT' | 'REP' | 'KNOWLEDGE_WORKER' | 'C_SUITE'
                            })
                          }
                          disabled={!isEditing}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="RESIDENT">
                              <div className="flex flex-col">
                                <span className="font-medium">Resident</span>
                                <span className="text-xs text-muted-foreground">Standard tax rates</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="NON_RESIDENT">
                              <div className="flex flex-col">
                                <span className="font-medium">Non-Resident</span>
                                <span className="text-xs text-muted-foreground">Higher tax rates (30% multiplier)</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="REP">
                              <div className="flex flex-col">
                                <span className="font-medium">REP</span>
                                <span className="text-xs text-muted-foreground">Resident Expert Program (15% flat tax)</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="KNOWLEDGE_WORKER">
                              <div className="flex flex-col">
                                <span className="font-medium">Knowledge Worker</span>
                                <span className="text-xs text-muted-foreground">Special incentives (10% flat tax)</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="C_SUITE">
                              <div className="flex flex-col">
                                <span className="font-medium">C-Suite</span>
                                <span className="text-xs text-muted-foreground">Executive level (20% multiplier)</span>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground mt-2">
                          {getEmployeeCategoryDescription(editedEmployee.employee_category || 'RESIDENT')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2">Important Notes</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• These settings are permanent and will persist unless manually changed</li>
                      <li>• Changes affect MTD tax calculations and statutory deductions</li>
                      <li>• Disability status provides additional tax relief benefits</li>
                      <li>• Employee category determines tax calculation method and rates</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="salary" className="space-y-4">
              <EmployeeSalaryTab 
                employee={employee} 
                onEmployeeUpdated={onEmployeeUpdated}
              />
            </TabsContent>

            <TabsContent value="training" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Training Records</h3>
                <Button 
                  onClick={() => {
                    toast({
                      title: "Feature Not Implemented",
                      description: "Training management functionality is coming soon.",
                      variant: "destructive",
                    });
                  }} 
                  size="sm"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Training
                </Button>
              </div>
              
              <div className="space-y-3">
                {training.map((item) => (
                  <Card key={item.id}>
                    <CardContent className="pt-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">{item.training_name}</h4>
                          <p className="text-sm text-gray-600">{item.provider}</p>
                          <div className="flex items-center space-x-4 mt-2">
                            <Badge variant={item.status === 'completed' ? 'default' : 'secondary'}>
                              {item.status}
                            </Badge>
                            {item.completion_date && (
                              <span className="text-sm text-gray-500">
                                Completed: {new Date(item.completion_date).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {training.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No training records found</p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="experience" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Work Experience</h3>
                <Button 
                  size="sm"
                  onClick={() => {
                    toast({
                      title: "Feature Not Implemented",
                      description: "Work experience management functionality is coming soon.",
                      variant: "destructive",
                    });
                  }}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Experience
                </Button>
              </div>
              
              <div className="space-y-3">
                {workExperience.map((item) => (
                  <Card key={item.id}>
                    <CardContent className="pt-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">{item.position}</h4>
                          <p className="text-sm text-gray-600">{item.company_name}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            {new Date(item.start_date).toLocaleDateString()} - {
                              item.is_current_position ? 'Present' : 
                              item.end_date ? new Date(item.end_date).toLocaleDateString() : 'N/A'
                            }
                          </p>
                          {item.responsibilities && (
                            <p className="text-sm mt-2">{item.responsibilities}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {workExperience.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No work experience records found</p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="skills" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Skills & Certifications</h3>
                <Button 
                  size="sm"
                  onClick={() => {
                    toast({
                      title: "Feature Not Implemented", 
                      description: "Skills management functionality is coming soon.",
                      variant: "destructive",
                    });
                  }}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Skill
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {skills.map((skill) => (
                  <Card key={skill.id}>
                    <CardContent className="pt-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">{skill.skill_name}</h4>
                          <div className="flex items-center space-x-2 mt-2">
                            <Badge variant="outline">{skill.proficiency_level}</Badge>
                            {skill.is_certified && (
                              <Badge variant="default">
                                <Award className="w-3 h-3 mr-1" />
                                Certified
                              </Badge>
                            )}
                          </div>
                          {skill.years_of_experience && (
                            <p className="text-sm text-gray-500 mt-1">
                              {skill.years_of_experience} years experience
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {skills.length === 0 && (
                  <div className="col-span-2">
                    <p className="text-center text-gray-500 py-8">No skills records found</p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="notes" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Notes & Additional Information</h3>
                <Button size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Note
                </Button>
              </div>
              
              <div className="space-y-3">
                {notes.map((note) => (
                  <Card key={note.id}>
                    <CardContent className="pt-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-medium">{note.title}</h4>
                            <Badge variant="outline">{note.category}</Badge>
                            {note.is_confidential && (
                              <Badge variant="destructive">Confidential</Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-700 mb-2">{note.content}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(note.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {notes.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No notes found</p>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <div className="border-t pt-6">
            <EPFCategoryOverride 
              employeeId={employee.id}
              nationality={employee.nationality}
              dateOfBirth={employee.date_of_birth}
              currentCategory={employee.epf_category}
              currentAgeGroup={employee.epf_age_group}
              currentOverride={employee.epf_category_override}
              onUpdate={onEmployeeUpdated}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
