
import { Button } from "@/components/ui/button";
import { Filter, RefreshCw, Plus } from "lucide-react";

interface LeaveFiltersProps {
  onRefresh: () => void;
  onNewRequest: () => void;
}

export const LeaveFilters = ({ onRefresh, onNewRequest }: LeaveFiltersProps) => {
  return (
    <div className="flex justify-between items-center">
      <div>
        <h3 className="text-lg font-semibold">Leave Requests</h3>
        <p className="text-gray-600">Manage and review all leave requests</p>
      </div>
      <div className="flex space-x-2">
        <Button variant="outline" size="sm">
          <Filter className="w-4 h-4 mr-2" />
          Filter
        </Button>
        <Button variant="outline" size="sm" onClick={onRefresh}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
        <Button size="sm" onClick={onNewRequest}>
          <Plus className="w-4 h-4 mr-2" />
          New Request
        </Button>
      </div>
    </div>
  );
};
