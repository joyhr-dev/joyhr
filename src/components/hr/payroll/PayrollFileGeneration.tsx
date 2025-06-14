
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { 
  Download, 
  Building, 
  FileText,
  Shield,
  Calculator
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface PayrollFileGenerationProps {
  user: User;
}

export const PayrollFileGeneration = ({ user }: PayrollFileGenerationProps) => {
  const [selectedBank, setSelectedBank] = useState("");
  const [companyDetails, setCompanyDetails] = useState({
    companyName: "",
    registrationNumber: "",
    epfNumber: "",
    socsoNumber: "",
    eisNumber: "",
    taxNumber: "",
    bankAccount: "",
    bankCode: ""
  });

  const { toast } = useToast();

  const malaysianBanks = [
    { code: "MBB", name: "Malayan Banking Berhad (Maybank)" },
    { code: "PBB", name: "Public Bank Berhad" },
    { code: "CIMB", name: "CIMB Bank Berhad" },
    { code: "RHB", name: "RHB Bank Berhad" },
    { code: "HLB", name: "Hong Leong Bank Berhad" },
    { code: "ABB", name: "AmBank (M) Berhad" },
    { code: "UOB", name: "United Overseas Bank (Malaysia) Berhad" },
    { code: "BSN", name: "Bank Simpanan Nasional" },
  ];

  const handleInputChange = (field: string, value: string) => {
    setCompanyDetails(prev => ({ ...prev, [field]: value }));
  };

  const generateBankFile = () => {
    toast({
      title: "Bank File Generated",
      description: "Electronic credit payment file has been generated successfully.",
    });
  };

  const generateStatutoryFile = (type: string) => {
    toast({
      title: `${type} File Generated`,
      description: `The ${type} statutory file has been generated successfully.`,
    });
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="bank" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="bank" className="flex items-center space-x-2">
            <Building className="w-4 h-4" />
            <span>Bank Payment Files</span>
          </TabsTrigger>
          <TabsTrigger value="statutory" className="flex items-center space-x-2">
            <Shield className="w-4 h-4" />
            <span>Statutory Files</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bank" className="space-y-6">
          {/* Company Details */}
          <Card>
            <CardHeader>
              <CardTitle>Company Banking Details</CardTitle>
              <CardDescription>Configure company details for electronic payment files</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    value={companyDetails.companyName}
                    onChange={(e) => handleInputChange("companyName", e.target.value)}
                    placeholder="Enter company name"
                  />
                </div>
                <div>
                  <Label htmlFor="registrationNumber">Registration Number</Label>
                  <Input
                    id="registrationNumber"
                    value={companyDetails.registrationNumber}
                    onChange={(e) => handleInputChange("registrationNumber", e.target.value)}
                    placeholder="Company registration number"
                  />
                </div>
                <div>
                  <Label htmlFor="bankAccount">Company Bank Account</Label>
                  <Input
                    id="bankAccount"
                    value={companyDetails.bankAccount}
                    onChange={(e) => handleInputChange("bankAccount", e.target.value)}
                    placeholder="Bank account number"
                  />
                </div>
                <div>
                  <Label htmlFor="bank">Bank</Label>
                  <Select value={selectedBank} onValueChange={setSelectedBank}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select bank" />
                    </SelectTrigger>
                    <SelectContent>
                      {malaysianBanks.map((bank) => (
                        <SelectItem key={bank.code} value={bank.code}>
                          {bank.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Bank File Generation */}
          <Card>
            <CardHeader>
              <CardTitle>Electronic Credit Payment File</CardTitle>
              <CardDescription>Generate bank file for electronic salary transfers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">File format: GIRO/Direct Credit</p>
                  <p className="text-sm text-gray-600">Compatible with Malaysian banks</p>
                </div>
                <Button onClick={generateBankFile} className="flex items-center space-x-2">
                  <Download className="w-4 h-4" />
                  <span>Generate Bank File</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="statutory" className="space-y-6">
          {/* Statutory Details */}
          <Card>
            <CardHeader>
              <CardTitle>Statutory Requirements</CardTitle>
              <CardDescription>Configure statutory numbers for Malaysian compliance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="epfNumber">EPF Employer Number</Label>
                  <Input
                    id="epfNumber"
                    value={companyDetails.epfNumber}
                    onChange={(e) => handleInputChange("epfNumber", e.target.value)}
                    placeholder="EPF employer number"
                  />
                </div>
                <div>
                  <Label htmlFor="socsoNumber">SOCSO Employer Number</Label>
                  <Input
                    id="socsoNumber"
                    value={companyDetails.socsoNumber}
                    onChange={(e) => handleInputChange("socsoNumber", e.target.value)}
                    placeholder="SOCSO employer number"
                  />
                </div>
                <div>
                  <Label htmlFor="eisNumber">EIS Reference Number</Label>
                  <Input
                    id="eisNumber"
                    value={companyDetails.eisNumber}
                    onChange={(e) => handleInputChange("eisNumber", e.target.value)}
                    placeholder="EIS reference number"
                  />
                </div>
                <div>
                  <Label htmlFor="taxNumber">Income Tax Number</Label>
                  <Input
                    id="taxNumber"
                    value={companyDetails.taxNumber}
                    onChange={(e) => handleInputChange("taxNumber", e.target.value)}
                    placeholder="Company tax number"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Statutory File Generation */}
          <Card>
            <CardHeader>
              <CardTitle>Statutory File Generation</CardTitle>
              <CardDescription>Generate files for Malaysian statutory requirements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-medium">EPF Contribution File</h4>
                      <p className="text-sm text-gray-500">Employee Provident Fund</p>
                    </div>
                    <Shield className="w-5 h-5 text-blue-500" />
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => generateStatutoryFile("EPF")}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Generate EPF File
                  </Button>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-medium">SOCSO/EIS File</h4>
                      <p className="text-sm text-gray-500">Social Security & Employment Insurance</p>
                    </div>
                    <Shield className="w-5 h-5 text-green-500" />
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => generateStatutoryFile("SOCSO/EIS")}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Generate SOCSO/EIS File
                  </Button>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-medium">Zakat File</h4>
                      <p className="text-sm text-gray-500">Zakat deduction file</p>
                    </div>
                    <Shield className="w-5 h-5 text-purple-500" />
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => generateStatutoryFile("Zakat")}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Generate Zakat File
                  </Button>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-medium">Tax Forms</h4>
                      <p className="text-sm text-gray-500">EA, CP159, BE forms</p>
                    </div>
                    <FileText className="w-5 h-5 text-red-500" />
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => generateStatutoryFile("Tax Forms")}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Generate Tax Forms
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
