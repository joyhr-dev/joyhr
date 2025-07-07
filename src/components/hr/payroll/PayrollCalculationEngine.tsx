
import { useState, useEffect } from "react";
import { calculateMTDPCB, EmployeeTaxData } from "@/utils/mtd-pcb-calculator";

interface Employee {
  id: string;
  employee_id: string;
  full_name: string;
  basic_salary: number;
  department: string;
  job_title: string;
  epf_rate?: number;
  socso_category?: string;
  eis_rate?: number;
  hrdc_rate?: number;
  tax_exemption_status?: string;
  ic_number?: string;
  tax_number?: string;
}

interface AllowanceType {
  id: string;
  name: string;
  is_taxable: boolean;
  include_in_epf: boolean;
  include_in_socso: boolean;
  include_in_eis: boolean;
  include_in_hrdc: boolean;
}

interface PayrollEntry {
  employee_id: string;
  employee_name: string;
  department: string;
  basic_salary: number;
  commission: number;
  bonus: number;
  overtime_amount: number;
  allowances: { [key: string]: number };
  deductions: { [key: string]: number };
  statutory_deductions: {
    epf: number;
    socso: number;
    eis: number;
    hrdc: number;
    mtd: number;
  };
  gross_pay: number;
  net_pay: number;
}

interface PayrollCalculationEngineProps {
  employees: Employee[];
  allowanceTypes: AllowanceType[];
  onCalculationComplete: (entries: PayrollEntry[]) => void;
}

export const PayrollCalculationEngine = ({ 
  employees, 
  allowanceTypes, 
  onCalculationComplete 
}: PayrollCalculationEngineProps) => {
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntry[]>([]);

  const calculateStatutoryDeductions = (employee: Employee, grossPay: number) => {
    const epfRate = (employee.epf_rate || 11) / 100;
    const eisRate = (employee.eis_rate || 0.2) / 100;
    const hrdcRate = (employee.hrdc_rate || 1) / 100;

    // EPF calculation (employee contribution)
    const epfContribution = Math.min(grossPay * epfRate, 5000 * epfRate);

    // SOCSO calculation (simplified - would need actual SOCSO table)
    let socsoContribution = 0;
    if (grossPay <= 4000) {
      if (grossPay <= 30) socsoContribution = 0.10;
      else if (grossPay <= 50) socsoContribution = 0.15;
      else if (grossPay <= 70) socsoContribution = 0.20;
      else if (grossPay <= 100) socsoContribution = 0.30;
      else if (grossPay <= 140) socsoContribution = 0.40;
      else if (grossPay <= 200) socsoContribution = 0.60;
      else if (grossPay <= 300) socsoContribution = 0.85;
      else if (grossPay <= 400) socsoContribution = 1.10;
      else if (grossPay <= 500) socsoContribution = 1.40;
      else socsoContribution = Math.min(grossPay * 0.005, 19.75); // Simplified
    }

    // EIS calculation
    const eisContribution = Math.min(grossPay * eisRate, 4000 * eisRate);

    // HRDC calculation (for companies with >10 employees)
    const hrdcContribution = grossPay * hrdcRate;

    return {
      epf: epfContribution,
      socso: socsoContribution,
      eis: eisContribution,
      hrdc: hrdcContribution
    };
  };

  const calculateTaxDeduction = (employee: Employee, taxableIncome: number) => {
    // Create tax data for MTD calculation
    const taxData: EmployeeTaxData = {
      employeeId: employee.id,
      fullName: employee.full_name,
      icNumber: employee.ic_number,
      taxNumber: employee.tax_number,
      residencyStatus: employee.tax_exemption_status === 'resident' ? 'resident' : 'non-resident',
      basicSalary: employee.basic_salary,
      allowances: {},
      reliefs: {
        personal: 12000, // Default personal relief for 2025
      }
    };

    const result = calculateMTDPCB(taxData, new Date().getMonth() + 1);
    return result.mtdCalculation.mtdAmount;
  };

  const calculatePayrollEntries = () => {
    const entries: PayrollEntry[] = employees.map(employee => {
      // Default values for demonstration
      const commission = 0;
      const bonus = 0;
      const overtime_amount = 0;
      const allowances: { [key: string]: number } = {};
      const deductions: { [key: string]: number } = {};

      // Calculate gross pay
      const gross_pay = employee.basic_salary + commission + bonus + overtime_amount + 
        Object.values(allowances).reduce((sum, amount) => sum + amount, 0);

      // Calculate statutory deductions
      const statutory = calculateStatutoryDeductions(employee, gross_pay);
      
      // Calculate tax deduction
      const mtd = calculateTaxDeduction(employee, gross_pay);

      const statutory_deductions = {
        ...statutory,
        mtd
      };

      // Calculate net pay
      const totalStatutoryDeductions = Object.values(statutory_deductions).reduce((sum, amount) => sum + amount, 0);
      const totalOtherDeductions = Object.values(deductions).reduce((sum, amount) => sum + amount, 0);
      const net_pay = gross_pay - totalStatutoryDeductions - totalOtherDeductions;

      return {
        employee_id: employee.id,
        employee_name: employee.full_name,
        department: employee.department,
        basic_salary: employee.basic_salary,
        commission,
        bonus,
        overtime_amount,
        allowances,
        deductions,
        statutory_deductions,
        gross_pay,
        net_pay
      };
    });

    setPayrollEntries(entries);
    onCalculationComplete(entries);
  };

  useEffect(() => {
    if (employees.length > 0) {
      calculatePayrollEntries();
    }
  }, [employees, allowanceTypes]);

  return null; // This is a calculation engine component, no UI
};
