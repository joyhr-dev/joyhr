import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, Settings2, FileText, Users } from "lucide-react";
import { PayslipPreviewTemplate } from "./PayslipPreviewTemplate";
import { BulkPayslipManagement } from "./BulkPayslipManagement";
import { Employee, PayrollEntry } from "@/types/payroll";
import { useCompanyContext } from "@/hooks/useUnifiedCompany";
import { useAuth } from "@/hooks/useUnifiedAuth";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface PayslipsProps {
  user: User;
}

// Mock data for preview - replace with actual data from props or context
const mockEmployee: Employee = {
  id: "emp-001",
  employee_id: "EMP001",
  full_name: "John Doe",
  department: "Engineering",
  position: "Software Developer",
  basic_salary: 5000,
  email: "john.doe@company.com",
  phone: "+60123456789",
  date_of_birth: "1990-01-01",
  hire_date: "2020-01-01",
  employee_category: "Regular",
  tax_category: "Standard",
  allowance_ids: [],
  created_at: "2020-01-01",
  updated_at: "2020-01-01"
};

const mockPayrollEntry: PayrollEntry = {
  id: "pay-001",
  employee_id: "emp-001",
  employee_name: "John Doe",
  basic_salary: 5000,
  overtime: 200,
  bonus: 500,
  commission: 0,
  allowances: 300,
  gross_pay: 6000,
  statutory_deductions: {
    epf_employee: 600,
    epf_employer: 600,
    epf: 1200,
    socso_employee: 30,
    socso_employer: 30,
    socso: 60,
    eis_employee: 5,
    eis_employer: 5,
    eis: 10,
    mtd: 200
  },
  total_deductions: 870,
  net_pay: 5130,
  pay_period_start: "2024-01-01",
  pay_period_end: "2024-01-31",
  pay_date: "2024-02-01",
  created_at: "2024-02-01",
  updated_at: "2024-02-01"
};

const mockPreviousMonth: PayrollEntry = {
  ...mockPayrollEntry,
  id: "pay-002",
  basic_salary: 5000,
  overtime: 150,
  bonus: 0,
  gross_pay: 5150,
  net_pay: 4280
};

const mockPreviousYear: PayrollEntry = {
  ...mockPayrollEntry,
  id: "pay-003",
  basic_salary: 4500,
  overtime: 100,
  bonus: 200,
  gross_pay: 4800,
  net_pay: 3930
};

export const Payslips = ({ user }: PayslipsProps) => {
  const [activeTab, setActiveTab] = useState("my-payslips");
  const { currentCompany } = useCompanyContext();
  const { userRole } = useAuth();
  
  // Check if user is HR Admin or System Admin
  const isAdmin = user.role === 'hr_admin' || 
                  user.role === 'system_admin' || 
                  userRole?.role === 'hr_admin' || 
                  userRole?.role === 'system_admin';

  // Prepare company data from company profile
  const companyData = currentCompany ? {
    name: currentCompany.name,
    address: currentCompany.address ? 
      `${currentCompany.address}${currentCompany.city ? `, ${currentCompany.city}` : ''}${currentCompany.state ? `, ${currentCompany.state}` : ''}${currentCompany.postcode ? ` ${currentCompany.postcode}` : ''}${currentCompany.country ? `, ${currentCompany.country}` : ''}`.trim() : 
      'Company Address',
    phone: currentCompany.phone || 'N/A',
    email: currentCompany.email || 'N/A',
    logo: currentCompany.logo_url || undefined
  } : undefined;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold text-white mb-2">Payslips</h2>
        <p className="text-blue-100">View, download, and customize employee payslips</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className={`grid w-full ${isAdmin ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <TabsTrigger value="my-payslips" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            My Payslips
          </TabsTrigger>
          <TabsTrigger value="design" className="flex items-center gap-2">
            <Settings2 className="w-4 h-4" />
            Design Settings
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="bulk-management" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Bulk Management
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="my-payslips" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>My Payslips</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4">View and download your payslips, {user.name}.</p>
              <div className="border rounded-md">
                <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
                  <div>
                    <p className="font-medium">May 2025</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Issued on: 2025-05-31</p>
                  </div>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium">April 2025</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Issued on: 2025-04-30</p>
                  </div>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="design" className="mt-6">
          <PayslipPreviewTemplate
            employee={mockEmployee}
            payrollEntry={mockPayrollEntry}
            companyData={companyData}
            previousMonthData={mockPreviousMonth}
            previousYearData={mockPreviousYear}
          />
        </TabsContent>

        {isAdmin && (
          <TabsContent value="bulk-management" className="mt-6">
            <BulkPayslipManagement user={user} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};
