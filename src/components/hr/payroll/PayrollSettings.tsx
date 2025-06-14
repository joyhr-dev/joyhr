
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  Settings, 
  FileText, 
  Calendar,
  Building,
  Shield
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface PayrollSettingsProps {
  user: User;
}

export const PayrollSettings = ({ user }: PayrollSettingsProps) => {
  const [automaticPayroll, setAutomaticPayroll] = useState(false);
  const [payrollDate, setPayrollDate] = useState("28");
  const [paySlipSettings, setPaySlipSettings] = useState({
    companyLogo: "",
    companyHeader: "",
    footerText: "",
    includeBarcode: false,
    templateStyle: "modern"
  });

  const { toast } = useToast();

  const handleSaveSettings = () => {
    toast({
      title: "Settings Saved",
      description: "Payroll settings have been updated successfully.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Payroll Schedule Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>Payroll Schedule</span>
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
                defaultValue="3"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pay Slip Design */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Pay Slip Design</span>
          </CardTitle>
          <CardDescription>Customize the appearance and content of employee pay slips</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="template-style">Template Style</Label>
            <Select 
              value={paySlipSettings.templateStyle} 
              onValueChange={(value) => setPaySlipSettings(prev => ({ ...prev, templateStyle: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="modern">Modern</SelectItem>
                <SelectItem value="classic">Classic</SelectItem>
                <SelectItem value="minimal">Minimal</SelectItem>
                <SelectItem value="corporate">Corporate</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="company-header">Company Header Text</Label>
            <Input
              id="company-header"
              value={paySlipSettings.companyHeader}
              onChange={(e) => setPaySlipSettings(prev => ({ ...prev, companyHeader: e.target.value }))}
              placeholder="Company Name and Address"
            />
          </div>

          <div>
            <Label htmlFor="footer-text">Footer Text</Label>
            <Textarea
              id="footer-text"
              value={paySlipSettings.footerText}
              onChange={(e) => setPaySlipSettings(prev => ({ ...prev, footerText: e.target.value }))}
              placeholder="Additional information or disclaimers"
              rows={3}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="include-barcode">Include Security Barcode</Label>
              <p className="text-sm text-gray-500">Add barcode for document verification</p>
            </div>
            <Switch
              id="include-barcode"
              checked={paySlipSettings.includeBarcode}
              onCheckedChange={(checked) => setPaySlipSettings(prev => ({ ...prev, includeBarcode: checked }))}
            />
          </div>

          <Button variant="outline" className="w-full">
            Preview Pay Slip Template
          </Button>
        </CardContent>
      </Card>

      {/* Company Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Building className="w-5 h-5" />
            <span>Company Information</span>
          </CardTitle>
          <CardDescription>Update company details for payroll documents</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="company-name">Company Name</Label>
              <Input id="company-name" placeholder="Company legal name" />
            </div>
            <div>
              <Label htmlFor="registration-no">Registration Number</Label>
              <Input id="registration-no" placeholder="Company registration number" />
            </div>
            <div>
              <Label htmlFor="tax-id">Tax Identification Number</Label>
              <Input id="tax-id" placeholder="Company tax ID" />
            </div>
            <div>
              <Label htmlFor="epf-no">EPF Employer Number</Label>
              <Input id="epf-no" placeholder="EPF employer number" />
            </div>
          </div>

          <div>
            <Label htmlFor="company-address">Company Address</Label>
            <Textarea
              id="company-address"
              placeholder="Complete company address"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Statutory Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Shield className="w-5 h-5" />
            <span>Statutory Compliance</span>
          </CardTitle>
          <CardDescription>Configure statutory deduction rates and settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="epf-rate">EPF Employee Rate (%)</Label>
              <Input id="epf-rate" type="number" step="0.01" defaultValue="11" />
            </div>
            <div>
              <Label htmlFor="socso-rate">SOCSO Employee Rate (%)</Label>
              <Input id="socso-rate" type="number" step="0.01" defaultValue="0.5" />
            </div>
            <div>
              <Label htmlFor="eis-rate">EIS Employee Rate (%)</Label>
              <Input id="eis-rate" type="number" step="0.01" defaultValue="0.2" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="tax-relief">Annual Tax Relief</Label>
              <Input id="tax-relief" type="number" defaultValue="9000" />
            </div>
            <div>
              <Label htmlFor="zakat-rate">Zakat Rate (%)</Label>
              <Input id="zakat-rate" type="number" step="0.01" defaultValue="2.5" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Settings */}
      <div className="flex justify-end">
        <Button onClick={handleSaveSettings} className="flex items-center space-x-2">
          <Settings className="w-4 h-4" />
          <span>Save All Settings</span>
        </Button>
      </div>
    </div>
  );
};
