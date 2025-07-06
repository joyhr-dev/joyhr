
import { PayrollTaxManagement } from "./PayrollTaxManagement";
import { PayrollDashboard } from "./PayrollDashboard";
import { PayrollProcessing } from "./PayrollProcessing";
import { PayrollReports } from "./PayrollReports";
import { PayrollSettings } from "./PayrollSettings";
import { Payslips } from "./Payslips";
import { PayrollFileGeneration } from "./PayrollFileGeneration";
import { AppUser } from "@/types/user";

interface PayrollContentProps {
  user: AppUser;
  payrollSubTab: string;
}

export const PayrollContent = ({ user, payrollSubTab }: PayrollContentProps) => {
  const renderContent = () => {
    switch (payrollSubTab) {
      case "dashboard":
        return <PayrollDashboard user={user} />;
      case "tax-management":
        return <PayrollTaxManagement user={user} />;
      case "processing":
        return <PayrollProcessing user={user} />;
      case "payslips":
        return <Payslips user={user} />;
      case "file-generation":
        return <PayrollFileGeneration user={user} />;
      case "reports":
        return <PayrollReports user={user} />;
      case "settings":
        return <PayrollSettings user={user} />;
      default:
        return <PayrollDashboard user={user} />;
    }
  };

  return (
    <div className="flex-1 p-6">
      {renderContent()}
    </div>
  );
};
