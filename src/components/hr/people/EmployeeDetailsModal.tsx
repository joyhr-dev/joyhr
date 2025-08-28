
import { EmployeeProfileView } from "./EmployeeProfileView";
import type { Employee } from "@/hooks/useEmployeeData";

interface EmployeeDetailsModalProps {
  employee: Employee | null;
  isOpen: boolean;
  onClose: () => void;
  onEmployeeUpdated: () => void;
}

export const EmployeeDetailsModal = ({ employee, isOpen, onClose, onEmployeeUpdated }: EmployeeDetailsModalProps) => {
  return (
    <EmployeeProfileView
      employee={employee}
      isOpen={isOpen}
      onClose={onClose}
      onEmployeeUpdated={onEmployeeUpdated}
    />
  );
};
