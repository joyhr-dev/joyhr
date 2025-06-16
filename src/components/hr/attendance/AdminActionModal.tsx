
import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface Employee {
  id: string;
  name: string;
}

interface AdminActionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  action: 'clock-in' | 'clock-out' | 'break' | null;
  workActivity: string;
  employees: Employee[];
  isSubmitting: boolean;
  onConfirm: (employeeId: string) => void;
}

export const AdminActionModal = ({
  open,
  onOpenChange,
  action,
  workActivity,
  employees,
  isSubmitting,
  onConfirm,
}: AdminActionModalProps) => {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    setFilteredEmployees(
      employees.filter(employee => 
        employee.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [searchTerm, employees]);

  const handleConfirm = () => {
    if (selectedEmployeeId) {
      onConfirm(selectedEmployeeId);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setSelectedEmployeeId('');
    setSearchTerm('');
  };

  const adminModalTitle = {
    'clock-in': 'Clock In for an Employee',
    'clock-out': 'Clock Out for an Employee',
    'break': 'Toggle Break for an Employee'
  };

  const adminModalDescription = {
    'clock-in': `Select an employee to clock them in with the activity: ${workActivity}.`,
    'clock-out': 'Select an employee to clock them out.',
    'break': 'Select an employee to start or end their break.'
  };

  if (!action) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{adminModalTitle[action]}</DialogTitle>
          <DialogDescription>{adminModalDescription[action]}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Input 
            placeholder="Search employee..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select onValueChange={setSelectedEmployeeId} value={selectedEmployeeId}>
            <SelectTrigger>
              <SelectValue placeholder="Select an employee" />
            </SelectTrigger>
            <SelectContent>
              {filteredEmployees.length > 0 ? (
                filteredEmployees.map(employee => (
                  <SelectItem key={employee.id} value={employee.id}>
                    {employee.name}
                  </SelectItem>
                ))
              ) : (
                <div className="p-2 text-sm text-gray-500">No employees found.</div>
              )}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button onClick={handleConfirm} disabled={isSubmitting || !selectedEmployeeId}>
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Action"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
