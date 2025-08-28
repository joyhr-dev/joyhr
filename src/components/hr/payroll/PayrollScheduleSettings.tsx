import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Save } from "lucide-react";

export const PayrollScheduleSettings = () => {
  const [automaticPayroll, setAutomaticPayroll] = useState(false);
  const [payrollDate, setPayrollDate] = useState("28");
  const [advanceNotice, setAdvanceNotice] = useState("3");

  const { toast } = useToast();

  const handleSaveSettings = () => {
    toast({
      title: "Settings Saved",
      description: "Payroll schedule settings have been updated successfully.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold text-white mb-2">Payroll Schedule</h2>
        <p className="text-blue-100">Configure when payroll is processed and released</p>
      </div>

      {/* Payroll Schedule Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>Payroll Schedule Configuration</span>
          </CardTitle>
          <CardDescription>Configure when payroll is processed and released</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="automatic-payroll">Automatic Payroll Release</Label>
              <p className="text-sm text-gray-500">Automatically process and release payroll on scheduled dates</p>
            </div>
            <Switch
              id="automatic-payroll"
              checked={automaticPayroll}
              onCheckedChange={setAutomaticPayroll}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="payroll-date">Payroll Date</Label>
              <Select value={payrollDate} onValueChange={setPayrollDate}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 28 }, (_, i) => i + 1).map(day => (
                    <SelectItem key={day} value={day.toString()}>
                      {day}th of each month
                    </SelectItem>
                  ))}
                  <SelectItem value="last">Last day of month</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="advance-notice">Advance Notice (days)</Label>
              <Input
                id="advance-notice"
                type="number"
                placeholder="Number of days"
                value={advanceNotice}
                onChange={(e) => setAdvanceNotice(e.target.value)}
              />
            </div>
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">Current Schedule</h4>
            <div className="text-sm text-blue-700 dark:text-blue-300">
              <p>• Payroll will be processed on the {payrollDate === 'last' ? 'last day' : `${payrollDate}th`} of each month</p>
              <p>• Employees will be notified {advanceNotice} days before payroll processing</p>
              <p>• {automaticPayroll ? 'Automatic processing is enabled' : 'Manual processing is required'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Settings */}
      <div className="flex justify-end">
        <Button onClick={handleSaveSettings} className="flex items-center space-x-2">
          <Save className="w-4 h-4" />
          <span>Save Schedule Settings</span>
        </Button>
      </div>
    </div>
  );
};
