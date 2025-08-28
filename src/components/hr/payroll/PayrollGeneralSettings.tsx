import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Building, Shield, Save } from "lucide-react";

export const PayrollGeneralSettings = () => {
  const [companyInfo, setCompanyInfo] = useState({
    companyName: "",
    registrationNo: "",
    taxId: "",
    epfNo: "",
    companyAddress: ""
  });

  const [statutoryRates, setStatutoryRates] = useState({
    epfRate: "11",
    socsoRate: "0.5",
    eisRate: "0.2",
    taxRelief: "9000",
    zakatRate: "2.5"
  });

  const { toast } = useToast();

  const handleSaveSettings = () => {
    toast({
      title: "Settings Saved",
      description: "General payroll settings have been updated successfully.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-slate-600 to-slate-800 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold text-white mb-2">General Payroll Settings</h2>
        <p className="text-slate-100">Configure company information and statutory compliance settings</p>
      </div>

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
              <Input 
                id="company-name" 
                placeholder="Company legal name"
                value={companyInfo.companyName}
                onChange={(e) => setCompanyInfo(prev => ({ ...prev, companyName: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="registration-no">Registration Number</Label>
              <Input 
                id="registration-no" 
                placeholder="Company registration number"
                value={companyInfo.registrationNo}
                onChange={(e) => setCompanyInfo(prev => ({ ...prev, registrationNo: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="tax-id">Tax Identification Number</Label>
              <Input 
                id="tax-id" 
                placeholder="Company tax ID"
                value={companyInfo.taxId}
                onChange={(e) => setCompanyInfo(prev => ({ ...prev, taxId: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="epf-no">EPF Employer Number</Label>
              <Input 
                id="epf-no" 
                placeholder="EPF employer number"
                value={companyInfo.epfNo}
                onChange={(e) => setCompanyInfo(prev => ({ ...prev, epfNo: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="company-address">Company Address</Label>
            <Textarea
              id="company-address"
              placeholder="Complete company address"
              rows={3}
              value={companyInfo.companyAddress}
              onChange={(e) => setCompanyInfo(prev => ({ ...prev, companyAddress: e.target.value }))}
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
              <Input 
                id="epf-rate" 
                type="number" 
                step="0.01" 
                value={statutoryRates.epfRate}
                onChange={(e) => setStatutoryRates(prev => ({ ...prev, epfRate: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="socso-rate">SOCSO Employee Rate (%)</Label>
              <Input 
                id="socso-rate" 
                type="number" 
                step="0.01" 
                value={statutoryRates.socsoRate}
                onChange={(e) => setStatutoryRates(prev => ({ ...prev, socsoRate: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="eis-rate">EIS Employee Rate (%)</Label>
              <Input 
                id="eis-rate" 
                type="number" 
                step="0.01" 
                value={statutoryRates.eisRate}
                onChange={(e) => setStatutoryRates(prev => ({ ...prev, eisRate: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="tax-relief">Annual Tax Relief</Label>
              <Input 
                id="tax-relief" 
                type="number" 
                value={statutoryRates.taxRelief}
                onChange={(e) => setStatutoryRates(prev => ({ ...prev, taxRelief: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="zakat-rate">Zakat Rate (%)</Label>
              <Input 
                id="zakat-rate" 
                type="number" 
                step="0.01" 
                value={statutoryRates.zakatRate}
                onChange={(e) => setStatutoryRates(prev => ({ ...prev, zakatRate: e.target.value }))}
              />
            </div>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-950/20 rounded-lg border border-slate-200 dark:border-slate-800">
            <h4 className="font-medium text-slate-900 dark:text-slate-100 mb-2">Current Statutory Rates</h4>
            <div className="text-sm text-slate-700 dark:text-slate-300">
              <p>• EPF: {statutoryRates.epfRate}%</p>
              <p>• SOCSO: {statutoryRates.socsoRate}%</p>
              <p>• EIS: {statutoryRates.eisRate}%</p>
              <p>• Annual Tax Relief: RM {statutoryRates.taxRelief}</p>
              <p>• Zakat Rate: {statutoryRates.zakatRate}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Settings */}
      <div className="flex justify-end">
        <Button onClick={handleSaveSettings} className="flex items-center space-x-2">
          <Save className="w-4 h-4" />
          <span>Save General Settings</span>
        </Button>
      </div>
    </div>
  );
};
