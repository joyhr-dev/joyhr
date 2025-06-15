
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Clock } from "lucide-react";
import { Company } from "@/types/company";

interface WorkHoursSetupProps {
  currentCompany: Company;
}

export const WorkHoursSetup = ({ currentCompany }: WorkHoursSetupProps) => {
  const [workStart, setWorkStart] = useState("09:00");
  const [workEnd, setWorkEnd] = useState("18:00");
  const [workingDays, setWorkingDays] = useState(["Mon", "Tue", "Wed", "Thu", "Fri"]);

  // Shift management is temporarily disabled to fix a build error.
  // We'll re-enable it once the underlying database issue is resolved.

  return (
    <Card className="mt-4 hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Clock className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          <span>Work Hours & Shifts</span>
        </CardTitle>
        <CardDescription>Define standard work schedules and shifts for the company</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="work-start-time">Standard Work Start Time</Label>
          <Input id="work-start-time" type="time" value={workStart} onChange={(e) => setWorkStart(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="work-end-time">Standard Work End Time</Label>
          <Input id="work-end-time" type="time" value={workEnd} onChange={(e) => setWorkEnd(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Working Days</Label>
          <div className="flex flex-wrap gap-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => (
              <Button 
                key={day} 
                variant={workingDays.includes(day) ? "default" : "outline"}
                onClick={() => {
                  const newWorkingDays = workingDays.includes(day)
                    ? workingDays.filter(d => d !== day)
                    : [...workingDays, day];
                  setWorkingDays(newWorkingDays);
                }}
              >
                {day}
              </Button>
            ))}
          </div>
        </div>
        <div className="pt-4 border-t">
          <Label className="text-base font-semibold">Shift Management</Label>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Shift management is temporarily disabled. We will restore this feature shortly.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
