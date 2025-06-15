
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";

export const LeaveFilters = () => {
  return (
    <div className="flex justify-between items-center">
      <div>
        <h3 className="text-lg font-semibold">Leave Administration</h3>
        <p className="text-gray-600">Manage and review all leave requests</p>
      </div>
      <div className="flex space-x-2">
        <Button variant="outline" size="sm">
          <Filter className="w-4 h-4 mr-2" />
          Filter
        </Button>
        <Button size="sm">
          New Request
        </Button>
      </div>
    </div>
  );
};
