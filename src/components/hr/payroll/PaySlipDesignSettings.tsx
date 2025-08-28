import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { FileText, Save, Eye } from "lucide-react";

export const PaySlipDesignSettings = () => {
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
      description: "Pay slip design settings have been updated successfully.",
    });
  };

  const handlePreview = () => {
    toast({
      title: "Preview",
      description: "Pay slip preview feature coming soon.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold text-white mb-2">Pay Slip Design</h2>
        <p className="text-green-100">Customize the appearance and content of employee pay slips</p>
      </div>

      {/* Pay Slip Design Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Pay Slip Template Configuration</span>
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

          <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
            <h4 className="font-medium text-green-900 dark:text-green-100 mb-2">Current Template</h4>
            <div className="text-sm text-green-700 dark:text-green-300">
              <p>• Style: {paySlipSettings.templateStyle.charAt(0).toUpperCase() + paySlipSettings.templateStyle.slice(1)}</p>
              <p>• Company Header: {paySlipSettings.companyHeader || 'Not set'}</p>
              <p>• Footer: {paySlipSettings.footerText || 'Not set'}</p>
              <p>• Security Barcode: {paySlipSettings.includeBarcode ? 'Enabled' : 'Disabled'}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePreview} className="flex items-center space-x-2">
              <Eye className="w-4 h-4" />
              <span>Preview Template</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Save Settings */}
      <div className="flex justify-end">
        <Button onClick={handleSaveSettings} className="flex items-center space-x-2">
          <Save className="w-4 h-4" />
          <span>Save Design Settings</span>
        </Button>
      </div>
    </div>
  );
};
