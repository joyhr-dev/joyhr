
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Calculator, 
  Download, 
  FileText, 
  Calendar,
  Settings,
  Users,
  BarChart3
} from "lucide-react";
import { PayrollDashboard } from "./payroll/PayrollDashboard";
import { PayrollProcessing } from "./payroll/PayrollProcessing";
import { PayrollFileGeneration } from "./payroll/PayrollFileGeneration";
import { PayrollReports } from "./payroll/PayrollReports";
import { PayrollSettings } from "./payroll/PayrollSettings";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface PayrollManagementProps {
  user: User;
}

export const PayrollManagement = ({ user }: PayrollManagementProps) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const { t } = useLanguage();

  const canManagePayroll = user.role === 'company_admin' || user.role === 'hr_admin';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('nav.payroll')}</h2>
          <p className="text-gray-600">Manage payroll processing and employee compensation</p>
        </div>
        <Badge variant="outline" className="flex items-center space-x-1">
          <Calculator className="w-4 h-4" />
          <span>{user.role === 'company_admin' ? 'Full Access' : user.role === 'hr_admin' ? 'HR Access' : 'View Only'}</span>
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="dashboard" className="flex items-center space-x-2">
            <BarChart3 className="w-4 h-4" />
            <span>{t('nav.dashboard')}</span>
          </TabsTrigger>
          {canManagePayroll && (
            <TabsTrigger value="processing" className="flex items-center space-x-2">
              <Calculator className="w-4 h-4" />
              <span>Processing</span>
            </TabsTrigger>
          )}
          {canManagePayroll && (
            <TabsTrigger value="files" className="flex items-center space-x-2">
              <Download className="w-4 h-4" />
              <span>File Generation</span>
            </TabsTrigger>
          )}
          <TabsTrigger value="reports" className="flex items-center space-x-2">
            <FileText className="w-4 h-4" />
            <span>Reports</span>
          </TabsTrigger>
          {user.role === 'company_admin' && (
            <TabsTrigger value="settings" className="flex items-center space-x-2">
              <Settings className="w-4 h-4" />
              <span>{t('nav.settings')}</span>
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="dashboard" className="mt-6">
          <PayrollDashboard user={user} />
        </TabsContent>

        {canManagePayroll && (
          <TabsContent value="processing" className="mt-6">
            <PayrollProcessing user={user} />
          </TabsContent>
        )}

        {canManagePayroll && (
          <TabsContent value="files" className="mt-6">
            <PayrollFileGeneration user={user} />
          </TabsContent>
        )}

        <TabsContent value="reports" className="mt-6">
          <PayrollReports user={user} />
        </TabsContent>

        {user.role === 'company_admin' && (
          <TabsContent value="settings" className="mt-6">
            <PayrollSettings user={user} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};
