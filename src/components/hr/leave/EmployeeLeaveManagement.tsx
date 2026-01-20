import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Search, 
  Plus, 
  Minus, 
  Calendar, 
  User, 
  Clock, 
  RefreshCw,
  Edit,
  Save,
  X
} from "lucide-react";
import { useCompanyData } from "@/hooks/useCompanyData";
import { useEmployeeData } from "@/hooks/useEmployeeData";
import { useToast } from "@/hooks/use-toast";
import { leaveService } from "@/services/leave-service";
import { 
  EmployeeLeaveSummary, 
  EmployeeLeaveAdjustment,
  LeaveType 
} from "@/types/leave";

// Interface that matches your actual employee data structure
interface Employee {
  id: string;
  employee_id: string | null;
  full_name: string;
  email: string | null;
  start_date: string;
  department: string;
  job_title: string;
  employment_type: string | null;
  probation_period: number | null;
  work_location: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export const EmployeeLeaveManagement = () => {
  const { currentCompany } = useCompanyData();
  const { employees, isLoading: employeesLoading, fetchEmployees } = useEmployeeData();
  const { toast } = useToast();
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [employeeLeaveSummary, setEmployeeLeaveSummary] = useState<EmployeeLeaveSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  // Adjustment dialog state
  const [isAdjustmentDialogOpen, setIsAdjustmentDialogOpen] = useState(false);
  const [selectedLeaveType, setSelectedLeaveType] = useState<LeaveType | null>(null);
  const [adjustmentData, setAdjustmentData] = useState({
    adjustmentType: 'credit' as 'credit' | 'deduct',
    adjustmentDays: 0,
    reason: '',
    referenceDocument: '',
    notes: ''
  });

  useEffect(() => {
    if (currentCompany?.id) {
      loadLeaveTypes();
    }
  }, [currentCompany?.id]);

  const loadLeaveTypes = async () => {
    if (currentCompany?.id) {
      const types = await leaveService.getLeaveTypes(currentCompany.id);
      setLeaveTypes(types);
    }
  };

  const handleEmployeeSelect = async (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsLoading(true);
    
    try {
      if (currentCompany?.id) {
        const summary = await leaveService.getEmployeeLeaveSummary(
          employee.id,
          currentCompany.id,
          selectedYear
        );
        setEmployeeLeaveSummary(summary);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load employee leave summary",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdjustment = (leaveType: LeaveType) => {
    setSelectedLeaveType(leaveType);
    setIsAdjustmentDialogOpen(true);
  };

  const submitAdjustment = async () => {
    if (!selectedEmployee || !selectedLeaveType || !currentCompany?.id) return;

    try {
      const adjustment = await leaveService.adjustEmployeeLeave(
        selectedEmployee.id,
        selectedLeaveType.id,
        currentCompany.id,
        selectedYear,
        adjustmentData.adjustmentType,
        adjustmentData.adjustmentDays,
        adjustmentData.reason,
        'current-user-id', // Would be actual user ID
        adjustmentData.referenceDocument,
        adjustmentData.notes
      );

      if (adjustment) {
        toast({
          title: "Success",
          description: `Leave ${adjustmentData.adjustmentType === 'credit' ? 'credited' : 'deducted'} successfully`,
        });
        
        // Refresh employee leave summary
        await handleEmployeeSelect(selectedEmployee);
        
        // Reset form and close dialog
        setAdjustmentData({
          adjustmentType: 'credit',
          adjustmentDays: 0,
          reason: '',
          referenceDocument: '',
          notes: ''
        });
        setIsAdjustmentDialogOpen(false);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit adjustment",
        variant: "destructive"
      });
    }
  };

  // Filter employees based on search term
  const filteredEmployees = employees.filter(emp =>
    emp.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.job_title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Format employee display name
  const getEmployeeDisplayName = (employee: Employee) => {
    return employee.full_name || `Employee ${employee.employee_id || employee.id}`;
  };

  // Format start date
  const formatStartDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return 'Invalid Date';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>Employee Leave Management</span>
          </CardTitle>
          <CardDescription>
            Manage individual employee leave entitlements, make adjustments, and view summaries
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search employees by name, email, department, or job title..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(year => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => fetchEmployees()}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Employee List */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Employees ({filteredEmployees.length})</CardTitle>
                  <CardDescription>
                    Select an employee to manage their leave
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {employeesLoading ? (
                    <div className="flex items-center justify-center h-32">
                      <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
                      <span className="ml-2 text-gray-500">Loading employees...</span>
                    </div>
                  ) : filteredEmployees.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <User className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <p>No employees found</p>
                      {searchTerm && <p className="text-sm">Try adjusting your search</p>}
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {filteredEmployees.map((employee) => (
                        <div
                          key={employee.id}
                          className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                            selectedEmployee?.id === employee.id
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                          }`}
                          onClick={() => handleEmployeeSelect(employee)}
                        >
                          <div className="font-medium text-sm">{getEmployeeDisplayName(employee)}</div>
                          <div className="text-xs text-gray-600">{employee.job_title}</div>
                          <div className="text-xs text-gray-500">{employee.department}</div>
                          {employee.employee_id && (
                            <div className="text-xs text-gray-400">ID: {employee.employee_id}</div>
                          )}
                          <div className="text-xs text-gray-400 mt-1">
                            Started: {formatStartDate(employee.start_date)}
                          </div>
                          {employee.employment_type && (
                            <div className="text-xs text-gray-400">
                              Type: {employee.employment_type}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Employee Leave Summary */}
            <div className="lg:col-span-2">
              {!selectedEmployee ? (
                <Card>
                  <CardContent className="flex items-center justify-center h-64">
                    <div className="text-center text-gray-500">
                      <User className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>Select an employee to view their leave summary</p>
                    </div>
                  </CardContent>
                </Card>
              ) : isLoading ? (
                <Card>
                  <CardContent className="flex items-center justify-center h-64">
                    <div className="text-center">
                      <RefreshCw className="w-8 h-8 mx-auto mb-2 animate-spin text-blue-500" />
                      <p className="text-gray-500">Loading leave summary...</p>
                    </div>
                  </CardContent>
                </Card>
              ) : employeeLeaveSummary ? (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{getEmployeeDisplayName(selectedEmployee)}</CardTitle>
                        <CardDescription>
                          Leave Summary for {selectedYear} • {selectedEmployee.department}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col items-end space-y-1">
                        <Badge variant="outline" className="text-xs">
                          {selectedEmployee.job_title}
                        </Badge>
                        {selectedEmployee.employee_id && (
                          <Badge variant="secondary" className="text-xs">
                            ID: {selectedEmployee.employee_id}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {/* Overall Summary */}
                    <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {employeeLeaveSummary.totalEntitlement}
                        </div>
                        <div className="text-sm text-gray-600">Total Entitlement</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {employeeLeaveSummary.totalUsed}
                        </div>
                        <div className="text-sm text-gray-600">Days Used</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">
                          {employeeLeaveSummary.totalRemaining}
                        </div>
                        <div className="text-sm text-gray-600">Days Remaining</div>
                      </div>
                    </div>

                    {/* Leave Type Details */}
                    <div className="space-y-4">
                      <h3 className="font-medium text-gray-900">Leave Type Breakdown</h3>
                      {employeeLeaveSummary.leaveTypeSummaries.map((summary) => (
                        <div key={summary.leaveTypeId} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <div 
                                className="w-4 h-4 rounded-full border" 
                                style={{ backgroundColor: summary.leaveTypeColor }}
                              />
                              <span className="font-medium">{summary.leaveTypeName}</span>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const leaveType = leaveTypes.find(lt => lt.id === summary.leaveTypeId);
                                if (leaveType) handleAdjustment(leaveType);
                              }}
                            >
                              <Edit className="w-3 h-3 mr-1" />
                              Adjust
                            </Button>
                          </div>
                          
                          <div className="grid grid-cols-4 gap-4 text-sm">
                            <div>
                              <div className="text-gray-500">Base</div>
                              <div className="font-medium">{summary.baseEntitlement}</div>
                            </div>
                            <div>
                              <div className="text-gray-500">Service Bonus</div>
                              <div className="font-medium">{summary.serviceBonus}</div>
                            </div>
                            <div>
                              <div className="text-gray-500">Adjustments</div>
                              <div className="font-medium">{summary.manualAdjustments}</div>
                            </div>
                            <div>
                              <div className="text-gray-500">Total</div>
                              <div className="font-medium">{summary.totalEntitlement}</div>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-4 mt-3 pt-3 border-t text-sm">
                            <div>
                              <div className="text-gray-500">Used</div>
                              <div className="font-medium">{summary.usedDays}</div>
                            </div>
                            <div>
                              <div className="text-gray-500">Remaining</div>
                              <div className="font-medium">{summary.remainingDays}</div>
                            </div>
                            <div>
                              <div className="text-gray-500">Carry Over</div>
                              <div className="font-medium">{summary.carriedOverDays}</div>
                            </div>
                          </div>
                          
                          <div className="mt-3 pt-3 border-t">
                            <div className="flex items-center justify-between text-xs text-gray-500">
                              <span>Next Reset: {new Date(summary.nextResetDate).toLocaleDateString()}</span>
                              <span className={summary.isEligibleForReset ? 'text-green-600' : 'text-orange-600'}>
                                {summary.isEligibleForReset ? 'Eligible for Reset' : 'Reset Pending'}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="flex items-center justify-center h-64">
                    <div className="text-center text-gray-500">
                      <Clock className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No leave summary available for this employee</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leave Adjustment Dialog */}
      <Dialog open={isAdjustmentDialogOpen} onOpenChange={setIsAdjustmentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Adjust Leave Entitlement</DialogTitle>
            <DialogDescription>
              {adjustmentData.adjustmentType === 'credit' ? 'Credit' : 'Deduct'} leave days for {selectedEmployee ? getEmployeeDisplayName(selectedEmployee) : 'Employee'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Leave Type</Label>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-4 h-4 rounded-full border" 
                    style={{ backgroundColor: selectedLeaveType?.color || '#ccc' }}
                  />
                  <span className="font-medium">{selectedLeaveType?.name}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Adjustment Type</Label>
              <Select 
                value={adjustmentData.adjustmentType} 
                onValueChange={(value) => setAdjustmentData(prev => ({ ...prev, adjustmentType: value as 'credit' | 'deduct' }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="credit">
                    <div className="flex items-center space-x-2">
                      <Plus className="w-4 h-4 text-green-600" />
                      <span>Credit (Add Days)</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="deduct">
                    <div className="flex items-center space-x-2">
                      <Minus className="w-4 h-4 text-red-600" />
                      <span>Deduct (Remove Days)</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Number of Days</Label>
              <Input
                type="number"
                min="0.5"
                step="0.5"
                value={adjustmentData.adjustmentDays}
                onChange={(e) => setAdjustmentData(prev => ({ ...prev, adjustmentDays: parseFloat(e.target.value) || 0 }))}
                placeholder="e.g., 2.5"
              />
            </div>

            <div className="space-y-2">
              <Label>Reason *</Label>
              <Textarea
                value={adjustmentData.reason}
                onChange={(e) => setAdjustmentData(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="Why is this adjustment being made?"
                rows={3}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Reference Document</Label>
              <Input
                value={adjustmentData.referenceDocument}
                onChange={(e) => setAdjustmentData(prev => ({ ...prev, referenceDocument: e.target.value }))}
                placeholder="Document number or reference"
              />
            </div>

            <div className="space-y-2">
              <Label>Additional Notes</Label>
              <Textarea
                value={adjustmentData.notes}
                onChange={(e) => setAdjustmentData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any additional information"
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAdjustmentDialogOpen(false)}>
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button 
              onClick={submitAdjustment}
              disabled={!adjustmentData.reason || adjustmentData.adjustmentDays <= 0}
              className={adjustmentData.adjustmentType === 'credit' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
            >
              <Save className="w-4 h-4 mr-2" />
              {adjustmentData.adjustmentType === 'credit' ? 'Credit' : 'Deduct'} Leave
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
