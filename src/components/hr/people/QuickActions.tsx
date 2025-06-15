
import { Button } from "@/components/ui/button";
import { UserPlus, Building, TrendingUp, RefreshCw } from "lucide-react";

interface QuickActionsProps {
  onAddEmployee: () => void;
  onRefresh: () => void;
}

export const QuickActions = ({ onAddEmployee, onRefresh }: QuickActionsProps) => {
  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <Button onClick={onAddEmployee} className="flex-1 sm:flex-none">
        <UserPlus className="w-4 h-4 mr-2" />
        Add New Employee
      </Button>
      <Button variant="outline">
        <Building className="w-4 h-4 mr-2" />
        Bulk Import
      </Button>
      <Button variant="outline">
        <TrendingUp className="w-4 h-4 mr-2" />
        Generate Report
      </Button>
      <Button variant="outline" onClick={onRefresh}>
        <RefreshCw className="w-4 h-4 mr-2" />
        Refresh Data
      </Button>
    </div>
  );
};
