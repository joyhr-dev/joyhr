
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Building, Save, Upload } from "lucide-react";

export const CompanyInformation = () => {
  const { toast } = useToast();
  
  const [companyInfo, setCompanyInfo] = useState({
    name: "TechCorp Solutions Sdn Bhd",
    registrationNumber: "201801234567",
    taxId: "C12345678",
    epfNumber: "EPF123456",
    socsoNumber: "SO123456",
    address: "Level 15, Menara TechCorp\nJalan Sultan Ismail",
    city: "Kuala Lumpur",
    state: "Kuala Lumpur",
    postcode: "50250",
    phone: "+603-2123-4567",
    email: "admin@techcorp.com.my",
    website: "www.techcorp.com.my",
    logo: "",
    description: "Leading technology solutions provider in Malaysia"
  });

  const handleSave = () => {
    toast({
      title: "Company Information Updated",
      description: "Company details have been saved successfully.",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Building className="w-5 h-5 text-blue-600" />
            <span>Basic Information</span>
          </CardTitle>
          <CardDescription>Manage your company's basic information and branding</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
              <Upload className="w-6 h-6 text-gray-400" />
            </div>
            <div>
              <Label>Company Logo</Label>
              <Button variant="outline" size="sm" className="mt-1">Upload Logo</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company-name">Company Name</Label>
              <Input
                id="company-name"
                value={companyInfo.name}
                onChange={(e) => setCompanyInfo({...companyInfo, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="registration-number">Registration Number</Label>
              <Input
                id="registration-number"
                value={companyInfo.registrationNumber}
                onChange={(e) => setCompanyInfo({...companyInfo, registrationNumber: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Company Description</Label>
            <Textarea
              id="description"
              value={companyInfo.description}
              onChange={(e) => setCompanyInfo({...companyInfo, description: e.target.value})}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Legal & Registration Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tax-id">Tax Identification Number</Label>
              <Input
                id="tax-id"
                value={companyInfo.taxId}
                onChange={(e) => setCompanyInfo({...companyInfo, taxId: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="epf-number">EPF Employer Number</Label>
              <Input
                id="epf-number"
                value={companyInfo.epfNumber}
                onChange={(e) => setCompanyInfo({...companyInfo, epfNumber: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="socso-number">SOCSO Employer Number</Label>
              <Input
                id="socso-number"
                value={companyInfo.socsoNumber}
                onChange={(e) => setCompanyInfo({...companyInfo, socsoNumber: e.target.value})}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Textarea
              id="address"
              value={companyInfo.address}
              onChange={(e) => setCompanyInfo({...companyInfo, address: e.target.value})}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={companyInfo.city}
                onChange={(e) => setCompanyInfo({...companyInfo, city: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                value={companyInfo.state}
                onChange={(e) => setCompanyInfo({...companyInfo, state: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="postcode">Postcode</Label>
              <Input
                id="postcode"
                value={companyInfo.postcode}
                onChange={(e) => setCompanyInfo({...companyInfo, postcode: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={companyInfo.phone}
                onChange={(e) => setCompanyInfo({...companyInfo, phone: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={companyInfo.email}
                onChange={(e) => setCompanyInfo({...companyInfo, email: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="website">Website</Label>
            <Input
              id="website"
              value={companyInfo.website}
              onChange={(e) => setCompanyInfo({...companyInfo, website: e.target.value})}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} className="flex items-center space-x-2">
          <Save className="w-4 h-4" />
          <span>Save Company Information</span>
        </Button>
      </div>
    </div>
  );
};
