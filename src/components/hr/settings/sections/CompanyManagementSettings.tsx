
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CompanyManagement } from "../../company/CompanyManagement";
import { CompanyUserManagement } from "../../company/CompanyUserManagement";
import { useCompanyData } from "@/hooks/useCompanyData";
import { Building2, Users } from "lucide-react";

export const CompanyManagementSettings = () => {
  const [activeTab, setActiveTab] = useState("companies");
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const { userCompanies, refreshCompanies } = useCompanyData();

  const handleCompanySelect = (companyId: string) => {
    setSelectedCompanyId(companyId);
    setActiveTab("users");
  };

  const selectedCompany = userCompanies.find(uc => uc.company_id === selectedCompanyId)?.company;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Company Management</h2>
        <p className="text-gray-600">Manage companies and their users</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="companies" className="flex items-center space-x-2">
            <Building2 className="w-4 h-4" />
            <span>Companies</span>
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center space-x-2">
            <Users className="w-4 h-4" />
            <span>Users</span>
            {selectedCompany && (
              <span className="text-xs text-gray-500">({selectedCompany.name})</span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="companies" className="mt-6">
          <CompanyManagement 
            userCompanies={userCompanies}
            onRefresh={refreshCompanies}
            onCompanySelect={handleCompanySelect}
          />
        </TabsContent>

        <TabsContent value="users" className="mt-6">
          {selectedCompanyId && selectedCompany ? (
            <CompanyUserManagement 
              companyId={selectedCompanyId}
              companyName={selectedCompany.name}
            />
          ) : (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Company</h3>
              <p className="text-gray-600">
                Please select a company from the Companies tab to manage its users.
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
