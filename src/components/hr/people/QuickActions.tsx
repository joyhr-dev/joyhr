
import { Button } from "@/components/ui/button";
import { UserPlus, Building, TrendingUp, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface QuickActionsProps {
  onAddEmployee: () => void;
  onRefresh: () => void;
}

export const QuickActions = ({ onAddEmployee, onRefresh }: QuickActionsProps) => {
  const { toast } = useToast();

  const handleBulkImport = () => {
    toast({
      title: "Bulk Import",
      description: "Opening bulk employee import wizard...",
    });
  };

  const handleGenerateReport = () => {
    toast({
      title: "Report Generated",
      description: "Employee report is being generated and will be available shortly.",
    });
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <Button onClick={onAddEmployee} className="flex-1 sm:flex-none">
        <UserPlus className="w-4 h-4 mr-2" />
        Add New Employee
      </Button>
      <Button variant="outline" onClick={handleBulkImport}>
        <Building className="w-4 h-4 mr-2" />
        Bulk Import
      </Button>
      <Button variant="outline" onClick={handleGenerateReport}>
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
