
import { LeaveDashboard } from "./LeaveDashboard";
import { LeaveAdministration } from "./LeaveAdministration";
import { LeaveConfiguration } from "./LeaveConfiguration";
import { LeaveReports } from "./LeaveReports";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveContentProps {
  user: User;
  activeSubTab: string;
}

export const LeaveContent = ({ user, activeSubTab }: LeaveContentProps) => {
  switch (activeSubTab) {
    case "dashboard":
      return <LeaveDashboard user={user} />;
    case "administration":
      return <LeaveAdministration user={user} />;
    case "configuration":
      return <LeaveConfiguration user={user} />;
    case "reports":
      return <LeaveReports user={user} />;
    default:
      return <LeaveDashboard user={user} />;
  }
};
