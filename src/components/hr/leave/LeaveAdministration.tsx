
import { LeaveFilters } from "./LeaveFilters";
import { LeaveRequestsList } from "./LeaveRequestsList";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveAdministrationProps {
  user: User;
}

// Mock leave data
const mockLeaves = [
  { id: "1", employee: "John Doe", type: "Annual", startDate: "2024-06-20", endDate: "2024-06-24", days: 5, status: "approved", reason: "Family vacation" },
  { id: "2", employee: "Jane Smith", type: "Sick", startDate: "2024-06-18", endDate: "2024-06-18", days: 1, status: "pending", reason: "Medical appointment" },
  { id: "3", employee: "Mike Chen", type: "Annual", startDate: "2024-06-25", endDate: "2024-06-30", days: 6, status: "rejected", reason: "Holiday trip" },
  { id: "4", employee: "Sarah Johnson", type: "Maternity", startDate: "2024-07-01", endDate: "2024-09-30", days: 90, status: "approved", reason: "Maternity leave" },
];

export const LeaveAdministration = ({ user }: LeaveAdministrationProps) => {
  const canAmendLeaves = user.role === 'company_admin' || user.role === 'hr_admin';

  return (
    <div className="space-y-6">
      <LeaveFilters />
      <LeaveRequestsList requests={mockLeaves} canAmendLeaves={canAmendLeaves} />
    </div>
  );
};
