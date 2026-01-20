import { useState, useEffect, useMemo } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { X, Save, User, CalendarDays, FileText, Search, Plus, Minus } from "lucide-react";
import { format } from "date-fns";
import { useCompanyData } from "@/hooks/useCompanyData";
import { useEmployeeData } from "@/hooks/useEmployeeData";
import { useToast } from "@/hooks/use-toast";
import { leaveService } from "@/services/leave-service";
import { LeaveType } from "@/types/leave";
import { Badge } from "@/components/ui/badge";

interface CreateLeaveRequestDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface LeaveRequestFormData {
  employeeIds: string[];
  leaveTypeId: string;
  selectedDates: Date[];
  isHalfDay: boolean;
  halfDayDates: Date[];
  daysRequested: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
}

export const CreateLeaveRequestDialog = ({ 
  isOpen, 
  onClose, 
  onSuccess 
}: CreateLeaveRequestDialogProps) => {
  const { currentCompany } = useCompanyData();
  const { employees } = useEmployeeData();
  const { toast } = useToast();
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllEmployees, setShowAllEmployees] = useState(false);
  const [selectedEmployees, setSelectedEmployees] = useState<any[]>([]);
  const [showEmployeeList, setShowEmployeeList] = useState(false);

  const [formData, setFormData] = useState<LeaveRequestFormData>({
    employeeIds: [],
    leaveTypeId: '',
    selectedDates: [],
    isHalfDay: false,
    halfDayDates: [],
    daysRequested: 0,
    reason: '',
    status: 'pending'
  });

  useEffect(() => {
    if (isOpen && currentCompany?.id) {
      loadLeaveTypes();
    }
  }, [isOpen, currentCompany?.id]);

  const loadLeaveTypes = async () => {
    if (currentCompany?.id) {
      const types = await leaveService.getLeaveTypes(currentCompany.id);
      setLeaveTypes(types);
    }
  };

  // Filter employees based on search query
  const filteredEmployees = useMemo(() => {
    if (!searchQuery.trim()) {
      return showAllEmployees ? employees : employees.slice(0, 10);
    }
    
    const query = searchQuery.toLowerCase();
    return employees.filter(employee => 
      employee.full_name?.toLowerCase().includes(query) ||
      employee.job_title?.toLowerCase().includes(query) ||
      employee.department?.toLowerCase().includes(query) ||
      employee.employee_id?.toLowerCase().includes(query)
    );
  }, [employees, searchQuery, showAllEmployees]);

  // Show employee list when field is clicked
  const handleFieldClick = () => {
    setShowEmployeeList(true);
  };

  const calculateDays = () => {
    let totalDays = 0;
    
    // Calculate full days
    const fullDayDates = formData.selectedDates.filter(date => 
      !formData.halfDayDates.some(halfDate => 
        halfDate.toDateString() === date.toDateString()
      )
    );
    totalDays += fullDayDates.length;
    
    // Calculate half days
    totalDays += formData.halfDayDates.length * 0.5;
    
    setFormData(prev => ({ ...prev, daysRequested: totalDays }));
  };

  useEffect(() => {
    calculateDays();
  }, [formData.selectedDates, formData.halfDayDates]);

  const handleEmployeeSelect = (employee: any) => {
    const isAlreadySelected = selectedEmployees.some(emp => emp.id === employee.id);
    
    if (isAlreadySelected) {
      // Remove employee if already selected
      setSelectedEmployees(prev => prev.filter(emp => emp.id !== employee.id));
      setFormData(prev => ({ 
        ...prev, 
        employeeIds: prev.employeeIds.filter(id => id !== employee.id) 
      }));
    } else {
      // Add employee to selection
      setSelectedEmployees(prev => [...prev, employee]);
      setFormData(prev => ({ 
        ...prev, 
        employeeIds: [...prev.employeeIds, employee.id] 
      }));
    }
    
    // Keep the search query for easy selection of more employees
    setSearchQuery("");
    setShowEmployeeList(false);
  };

  const toggleHalfDay = (date: Date) => {
    const dateString = date.toDateString();
    const isHalfDay = formData.halfDayDates.some(d => d.toDateString() === dateString);
    
    if (isHalfDay) {
      // Remove from half day dates
      setFormData(prev => ({
        ...prev,
        halfDayDates: prev.halfDayDates.filter(d => d.toDateString() !== dateString)
      }));
    } else {
      // Add to half day dates
      setFormData(prev => ({
        ...prev,
        halfDayDates: [...prev.halfDayDates, date]
      }));
    }
  };

  const removeDate = (date: Date) => {
    const dateString = date.toDateString();
    setFormData(prev => ({
      ...prev,
      selectedDates: prev.selectedDates.filter(d => d.toDateString() !== dateString),
      halfDayDates: prev.halfDayDates.filter(d => d.toDateString() !== dateString)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentCompany?.id) {
      toast({
        title: "Error",
        description: "Company not found",
        variant: "destructive"
      });
      return;
    }

    if (formData.employeeIds.length === 0 || !formData.leaveTypeId || formData.selectedDates.length === 0) {
      toast({
        title: "Error",
        description: "Please fill in all required fields and select at least one date",
        variant: "destructive"
      });
      return;
    }

    if (formData.daysRequested <= 0) {
      toast({
        title: "Error",
        description: "Invalid date selection",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      // Create individual leave requests for each employee and date combination
      const requests = [];
      
      for (const employeeId of formData.employeeIds) {
        const employee = employees.find(e => e.id === employeeId);
        if (!employee) continue;
        
        for (const date of formData.selectedDates) {
          const isHalfDay = formData.halfDayDates.some(d => d.toDateString() === date.toDateString());
          // Convert to integer: 0.5 becomes 1 (half day), 1 becomes 1 (full day)
          // We'll store half-day information in the reason field for now
          const daysRequested = 1; // Always 1 day, half-day is indicated in reason
          
          const requestData = {
            userId: employeeId,
            employeeName: employee.full_name || '',
            leaveTypeId: formData.leaveTypeId,
            leaveTypeName: leaveTypes.find(lt => lt.id === formData.leaveTypeId)?.name || '',
            startDate: date.toISOString().split('T')[0],
            endDate: date.toISOString().split('T')[0], // Same date for individual selection
            daysRequested: daysRequested,
            reason: `${formData.reason}${isHalfDay ? ' (Half Day)' : ''}`,
            status: formData.status,
            companyId: currentCompany.id
          };
          
          console.log('Creating leave request with data:', requestData);
          
          const request = await leaveService.createLeaveRequest(requestData);
          
          if (request) {
            requests.push(request);
            console.log('Successfully created request:', request);
          } else {
            console.error('Failed to create request for:', requestData);
          }
        }
      }

      if (requests.length > 0) {
        toast({
          title: "Success",
          description: `Successfully created ${requests.length} leave request(s)`,
        });
        
        // Reset form and close dialog
        setFormData({
          employeeIds: [],
          leaveTypeId: '',
          selectedDates: [],
          isHalfDay: false,
          halfDayDates: [],
          daysRequested: 0,
          reason: '',
          status: 'pending'
        });
        
        onSuccess();
        onClose();
      } else {
        throw new Error("Failed to create leave requests");
      }
    } catch (error) {
      console.error('Error creating leave requests:', error);
      toast({
        title: "Error",
        description: `Failed to create leave requests: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      employeeIds: [],
      leaveTypeId: '',
      selectedDates: [],
      isHalfDay: false,
      halfDayDates: [],
      daysRequested: 0,
      reason: '',
      status: 'pending'
    });
    setSearchQuery("");
    setShowAllEmployees(false);
    setSelectedEmployees([]);
    setShowEmployeeList(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const getEmployeeDisplayName = (employee: any) => {
    return employee.full_name || `Employee ${employee.employee_id || employee.id}`;
  };

  const isDateHalfDay = (date: Date) => {
    return formData.halfDayDates.some(d => d.toDateString() === date.toDateString());
  };

  // Get employee start date for calendar validation
  const getEmployeeStartDate = () => {
    if (selectedEmployees.length === 0) return new Date(2020, 0, 1); // Default to 2020 if no employees
    
    // Get the earliest start date among selected employees
    const startDates = selectedEmployees
      .map(emp => emp.start_date)
      .filter(date => date)
      .map(date => new Date(date));
    
    if (startDates.length === 0) return new Date(2020, 0, 1);
    return new Date(Math.min(...startDates.map(d => d.getTime())));
  };

  // Get future date limit for calendar validation (allow up to 1 year from now)
  const getFutureDateLimit = () => {
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);
    futureDate.setHours(23, 59, 59, 999);
    return futureDate;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <CalendarDays className="w-5 h-5" />
            <span>Create New Leave Request</span>
          </DialogTitle>
          <DialogDescription>
            Create leave requests for an employee. You can select individual dates and mark them as half days.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Employee Selection with Search */}
          <div className="space-y-2">
            <Label htmlFor="employee" className="flex items-center space-x-2">
              <User className="w-4 h-4" />
              <span>Employee *</span>
            </Label>
            
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search by name, department, position, or employee ID..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value === '') {
                    setSelectedEmployees([]);
                                          setFormData(prev => ({ ...prev, employeeIds: [] }));
                    setShowEmployeeList(false);
                  }
                }}
                onClick={handleFieldClick}
                onFocus={() => {
                  if (searchQuery.trim()) {
                    setShowEmployeeList(true);
                  }
                }}
                className="pl-10"
              />
              
              {/* Employee List Dropdown */}
              {showEmployeeList && (
                <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
                  {filteredEmployees.length === 0 ? (
                    <div className="p-3 text-center text-gray-500">
                      {searchQuery.trim() ? "No employees found" : "No employees available"}
                    </div>
                  ) : (
                    <>
                                             {filteredEmployees.map((employee) => {
                         const isSelected = selectedEmployees.some(emp => emp.id === employee.id);
                         return (
                           <div
                             key={employee.id}
                             className={`p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 ${
                               isSelected ? 'bg-blue-50 border-blue-200' : ''
                             }`}
                             onClick={() => handleEmployeeSelect(employee)}
                           >
                             <div className="flex items-center justify-between">
                               <div className="flex flex-col">
                                 <span className="font-medium text-gray-900">{getEmployeeDisplayName(employee)}</span>
                                 <span className="text-sm text-gray-600">
                                   {employee.job_title} • {employee.department}
                                 </span>
                                 {employee.employee_id && (
                                   <span className="text-xs text-gray-500">ID: {employee.employee_id}</span>
                                 )}
                               </div>
                               {isSelected && (
                                 <div className="flex items-center space-x-2">
                                   <span className="text-xs text-blue-600 font-medium">Selected</span>
                                   <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                 </div>
                               )}
                             </div>
                           </div>
                         );
                       })}
                      
                      {!showAllEmployees && employees.length > 10 && (
                        <div className="p-2 border-t">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowAllEmployees(true)}
                            className="w-full"
                          >
                            Show all {employees.length} employees
                          </Button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Selected Employees Display */}
            {selectedEmployees.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Selected Employees ({selectedEmployees.length})
                </Label>
                {selectedEmployees.map((employee) => (
                  <div key={employee.id} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium text-blue-900">{getEmployeeDisplayName(employee)}</span>
                        <div className="text-sm text-blue-700">
                          {employee.job_title} • {employee.department}
                          {employee.start_date && (
                            <span> • Started: {format(new Date(employee.start_date), "MMM dd, yyyy")}</span>
                          )}
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedEmployees(prev => prev.filter(emp => emp.id !== employee.id));
                          setFormData(prev => ({ 
                            ...prev, 
                            employeeIds: prev.employeeIds.filter(id => id !== employee.id) 
                          }));
                        }}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Leave Type Selection */}
          <div className="space-y-2">
            <Label htmlFor="leaveType" className="flex items-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>Leave Type *</span>
            </Label>
            <Select 
              value={formData.leaveTypeId} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, leaveTypeId: value }))}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select leave type" />
              </SelectTrigger>
              <SelectContent>
                {leaveTypes.map((leaveType) => (
                  <SelectItem key={leaveType.id} value={leaveType.id}>
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full border" 
                        style={{ backgroundColor: leaveType.color }}
                      />
                      <span>{leaveType.name}</span>
                      <span className="text-xs text-gray-500">
                        ({leaveType.defaultDays.toFixed(1)} days)
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date Selection */}
          <div className="space-y-4">
            <Label>Select Dates *</Label>
            
            {/* Calendar - 2 Months Side by Side */}
            <div className="border rounded-lg p-4">
              <div className="grid grid-cols-2 gap-6">
                {/* Current Month */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Current Month</h4>
                  <Calendar
                    mode="multiple"
                    selected={formData.selectedDates}
                    onSelect={(dates) => {
                      if (dates) {
                        setFormData(prev => ({ ...prev, selectedDates: dates }));
                      }
                    }}
                    className="rounded-md border-0"
                    disabled={(date) => {
                      const startDate = getEmployeeStartDate();
                      const futureLimit = getFutureDateLimit();
                      return date < startDate || date > futureLimit;
                    }}
                  />
                </div>
                
                {/* Next Month */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Next Month</h4>
                  <Calendar
                    mode="multiple"
                    selected={formData.selectedDates}
                    onSelect={(dates) => {
                      if (dates) {
                        setFormData(prev => ({ ...prev, selectedDates: dates }));
                      }
                    }}
                    className="rounded-md border-0"
                    disabled={(date) => {
                      const startDate = getEmployeeStartDate();
                      const futureLimit = getFutureDateLimit();
                      return date < startDate || date > futureLimit;
                    }}
                    month={new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1)}
                  />
                </div>
              </div>
              
              {/* Date Range Info */}
              <div className="mt-3 p-2 bg-gray-50 rounded text-xs text-gray-600">
                <span>Available dates: From {format(getEmployeeStartDate(), "MMM dd, yyyy")} to {format(getFutureDateLimit(), "MMM dd, yyyy")}</span>
              </div>
            </div>

            {/* Selected Dates Display */}
            {formData.selectedDates.length > 0 && (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>Selected Dates ({formData.selectedDates.length})</Label>
                  <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg border border-blue-200">
                    <div className="flex items-start space-x-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <div>
                        <p className="font-medium text-blue-800 mb-1">How to use half-day toggle:</p>
                        <ul className="text-blue-700 space-y-1 text-xs">
                          <li>• <strong>+ button</strong>: Click to mark a date as half-day (0.5 days)</li>
                          <li>• <strong>- button</strong>: Click to remove half-day status (1 full day)</li>
                          <li>• <strong>X button</strong>: Remove the entire date from selection</li>
                        </ul>
                        <p className="text-blue-600 mt-2 text-xs">
                          Half-day dates will be highlighted with a blue "½ day" badge
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.selectedDates
                    .sort((a, b) => a.getTime() - b.getTime())
                    .map((date) => (
                      <div key={date.toDateString()} className="flex items-center space-x-2">
                        <Badge 
                          variant={isDateHalfDay(date) ? "secondary" : "default"}
                          className="flex items-center space-x-2 px-3 py-2"
                        >
                          <span className="font-medium">{format(date, "MMM dd, yyyy")}</span>
                          {isDateHalfDay(date) && (
                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded ml-2">½ day</span>
                          )}
                          <div className="flex items-center space-x-1 ml-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => toggleHalfDay(date)}
                              className={`h-6 w-6 p-0 border-2 ${
                                isDateHalfDay(date) 
                                  ? 'bg-red-100 border-red-300 text-red-700 hover:bg-red-200' 
                                  : 'bg-green-100 border-green-300 text-green-700 hover:bg-green-200'
                              }`}
                              title={isDateHalfDay(date) ? "Remove half day" : "Make half day"}
                            >
                              {isDateHalfDay(date) ? <Minus className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => removeDate(date)}
                              className="h-6 w-6 p-0 hover:bg-red-50 border-2 border-red-300 text-red-600 hover:bg-red-100"
                              title="Remove date"
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        </Badge>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Days Requested Display */}
          <div className="space-y-2">
            <Label>Total Leave Days</Label>
            <div className="p-3 bg-gray-50 rounded-lg">
              <span className="text-lg font-semibold text-blue-600">
                {formData.daysRequested} {formData.daysRequested === 1 ? 'day' : 'days'}
              </span>
              {formData.selectedDates.length > 0 && (
                <div className="text-sm text-gray-600 mt-1">
                  {formData.selectedDates.length} date(s) selected
                  {formData.halfDayDates.length > 0 && (
                    <span> • {formData.halfDayDates.length} half day(s)</span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Leave *</Label>
            <Textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
              placeholder="Please provide a reason for this leave request..."
              rows={3}
              required
            />
          </div>

          {/* Status (for HR) */}
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select 
              value={formData.status} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, status: value as any }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="flex space-x-2">
            <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              <Save className="w-4 h-4 mr-2" />
              {isLoading ? "Creating..." : "Create Request(s)"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
