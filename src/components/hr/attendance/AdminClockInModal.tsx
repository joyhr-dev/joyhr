import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Employee {
  id: string; // employees.id
  full_name: string;
  employee_id?: string;
  email?: string;
  user_id?: string; // Optional - only if employee has user account
  employment_status?: string;
}

interface AdminClockInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (employeeId: string, employeeRecordId: string, reason: string, customTime?: string) => Promise<void>;
  companyId: string;
  action: 'clockIn' | 'clockOut' | 'break';
}

export const AdminClockInModal = ({
  isOpen,
  onClose,
  onConfirm,
  companyId,
  action,
}: AdminClockInModalProps) => {
  const { toast } = useToast();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [useCustomTime, setUseCustomTime] = useState(false);
  const [customTime, setCustomTime] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && companyId) {
      fetchEmployees();
      // Reset form when modal opens
      setSelectedEmployeeId('');
      setReason('');
      setUseCustomTime(false);
      setCustomTime('');
    }
  }, [isOpen, companyId]);

  const fetchEmployees = async () => {
    setIsLoading(true);
    try {
      // Fetch employees with allowed employment statuses for clock-in
      const allowedStatuses = ['no_user_account', 'probation', 'active', 'permanent'];
      
      const { data: employeesData, error: empError } = await supabase
        .from('employees')
        .select('id, full_name, employee_id, email, employment_status')
        .eq('company_id', companyId)
        .in('employment_status', allowedStatuses)
        .order('full_name');

      if (empError) {
        console.error('Error fetching employees:', empError);
        throw empError;
      }

      if (!employeesData || employeesData.length === 0) {
        setEmployees([]);
        toast({
          title: 'No Eligible Employees',
          description: 'No employees found with eligible employment status for clock-in.',
          variant: 'default',
        });
        return;
      }

      // For each employee, try to find their user_id if they have one
      const employeesWithUserInfo = await Promise.all(
        employeesData.map(async (emp) => {
          let userId: string | null = null;

          // Try to find user account by email if employee has email
          // Match profiles to employees by email only (no employee_id in profiles table)
          if (emp.email) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('id')
              .eq('email', emp.email)
              .maybeSingle();
            
            if (profile) {
              userId = profile.id;
            }
          }

          return {
            id: emp.id, // employees.id - use this as the identifier
            full_name: emp.full_name,
            employee_id: emp.employee_id || undefined,
            email: emp.email || undefined,
            employment_status: emp.employment_status || undefined,
            user_id: userId || undefined, // Optional - only if they have user account
          };
        })
      );

      // Sort by full name
      employeesWithUserInfo.sort((a, b) => a.full_name.localeCompare(b.full_name));

      setEmployees(employeesWithUserInfo);
    } catch (error: any) {
      console.error('Error fetching employees:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to load employees. Please try again.',
        variant: 'destructive',
      });
      setEmployees([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedEmployeeId) {
      toast({
        title: 'Validation Error',
        description: 'Please select an employee.',
        variant: 'destructive',
      });
      return;
    }

    const selectedEmployee = employees.find(emp => emp.id === selectedEmployeeId);
    if (!selectedEmployee) {
      toast({
        title: 'Validation Error',
        description: 'Selected employee not found.',
        variant: 'destructive',
      });
      return;
    }

    if (!reason.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please provide a reason for this action.',
        variant: 'destructive',
      });
      return;
    }

    // Validate custom time if using it
    if (action === 'clockIn' && useCustomTime && !customTime.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please provide a clock-in time.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Pass employee_id (user_id if exists, otherwise null), employee record id, reason, and custom time
      const timeToUse = (action === 'clockIn' && useCustomTime && customTime.trim()) 
        ? new Date(customTime).toISOString() 
        : undefined;
      await onConfirm(selectedEmployee.user_id || null, selectedEmployee.id, reason.trim(), timeToUse);
      setSelectedEmployeeId('');
      setReason('');
      setUseCustomTime(false);
      setCustomTime('');
      onClose();
    } catch (error) {
      // Error handling is done in the parent component
    } finally {
      setIsSubmitting(false);
    }
  };

  const actionLabels = {
    clockIn: 'Clock In',
    clockOut: 'Clock Out',
    break: 'Break',
  };

  const selectedEmployee = employees.find(emp => emp.id === selectedEmployeeId);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Admin {actionLabels[action]} - Employee</DialogTitle>
          <DialogDescription>
            Select an employee and provide a reason for this action.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="employee">Employee *</Label>
            {isLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="ml-2 text-sm text-gray-600">Loading employees...</span>
              </div>
            ) : (
              <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                <SelectTrigger id="employee">
                  <SelectValue placeholder="Select an employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((employee) => (
                    <SelectItem key={employee.id} value={employee.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>
                          {employee.full_name}
                          {employee.employee_id && ` (${employee.employee_id})`}
                        </span>
                        {!employee.user_id && (
                          <span className="ml-2 text-xs text-orange-600 dark:text-orange-400">
                            (No User Account)
                          </span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {selectedEmployee && (
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {selectedEmployee.email && (
                  <div>Email: {selectedEmployee.email}</div>
                )}
              </div>
            )}
          </div>

          {action === 'clockIn' && (
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="useCustomTime"
                  checked={useCustomTime}
                  onChange={(e) => setUseCustomTime(e.target.checked)}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="useCustomTime" className="cursor-pointer">
                  Set custom clock-in time
                </Label>
              </div>
              {useCustomTime && (
                <div className="space-y-2">
                  <Label htmlFor="customTime">Clock-In Time *</Label>
                  <Input
                    id="customTime"
                    type="datetime-local"
                    value={customTime}
                    onChange={(e) => setCustomTime(e.target.value)}
                  />
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Select the date and time when the employee should be clocked in.
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="reason">Reason *</Label>
            <Textarea
              id="reason"
              placeholder="e.g., Employee forgot to clock in, Manager approval, etc."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              className="resize-none"
            />
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Please provide a clear reason for this administrative action.
            </div>
          </div>

          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md p-3">
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
              <div className="text-sm text-yellow-800 dark:text-yellow-200">
                <strong>Confirmation Required:</strong> This action will be recorded as an
                administrative override. Please ensure you have verified the need for this action.
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !selectedEmployeeId || !reason.trim()}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              `Confirm ${actionLabels[action]}`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

