
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { LeaveHeader } from "./leave/LeaveHeader";
import { LeaveContent } from "./leave/LeaveContent";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveManagementProps {
  user: User;
  initialSubTab?: string;
  onSubTabChange?: (tab: string) => void;
}

export const LeaveManagement = ({ 
  user, 
  initialSubTab = "dashboard",
  onSubTabChange 
}: LeaveManagementProps) => {
  const [activeSubTab, setActiveSubTab] = useState(initialSubTab);
  const [viewMode, setViewMode] = useState<"self" | "company">("self");

  useEffect(() => {
    setActiveSubTab(initialSubTab);
  }, [initialSubTab]);

  const handleSubTabChange = (tab: string) => {
    setActiveSubTab(tab);
    onSubTabChange?.(tab);
  };

  return (
    <div className="space-y-6">
      <LeaveHeader 
        user={user}
        activeSubTab={activeSubTab}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <Card>
        <CardContent className="p-6">
          <LeaveContent user={user} activeSubTab={activeSubTab} />
        </CardContent>
      </Card>
    </div>
  );
};
