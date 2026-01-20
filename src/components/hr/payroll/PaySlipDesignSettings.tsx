import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Save } from "lucide-react";
import { PayslipPreviewTemplate } from "./PayslipPreviewTemplate";
import { Employee, PayrollEntry } from "@/types/payroll";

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

const mockCompanyData = {
  name: "JOY HR Solutions",
  address: "123 Business Street, Kuala Lumpur, Malaysia",
  phone: "+603-1234-5678",
  email: "hr@joy-hr.com"
};

export const PaySlipDesignSettings = () => {
  const { toast } = useToast();

  const handleSaveSettings = () => {
    toast({
      title: "Settings Saved",
      description: "Pay slip design settings have been updated successfully.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold text-white mb-2">Pay Slip Design</h2>
        <p className="text-green-100">Customize the appearance and content of employee pay slips</p>
      </div>

      {/* Save Settings */}
      <div className="flex justify-end">
        <Button onClick={handleSaveSettings} className="flex items-center space-x-2">
          <Save className="w-4 h-4" />
          <span>Save Design Settings</span>
        </Button>
      </div>

      {/* Payslip Preview Template */}
      <PayslipPreviewTemplate
        employee={mockEmployee}
        payrollEntry={mockPayrollEntry}
        companyData={mockCompanyData}
        previousMonthData={mockPreviousMonth}
        previousYearData={mockPreviousYear}
      />
    </div>
  );
};
