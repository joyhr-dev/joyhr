import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

interface EmployeePayrollData {
  employee: Employee;
  commission: number;
  bonus: number;
  overtime_amount: number;
  allowances: { [key: string]: number };
  deductions: { [key: string]: number };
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
  const [employeeData, setEmployeeData] = useState<EmployeePayrollData[]>([]);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    // Initialize employee data with empty values
    const initialData = employees.map(employee => ({
      employee,
      commission: 0,
      bonus: 0,
      overtime_amount: 0,
      allowances: {},
      deductions: {}
    }));
    setEmployeeData(initialData);
  }, [employees]);

  const updateEmployeeData = (employeeId: string, field: string, value: number) => {
    setEmployeeData(prev => prev.map(data => 
      data.employee.id === employeeId 
        ? { ...data, [field]: value }
        : data
    ));
  };

  const updateEmployeeAllowance = (employeeId: string, allowanceType: string, value: number) => {
    setEmployeeData(prev => prev.map(data => 
      data.employee.id === employeeId 
        ? { 
            ...data, 
            allowances: { ...data.allowances, [allowanceType]: value }
          }
        : data
    ));
  };

  const updateEmployeeDeduction = (employeeId: string, deductionType: string, value: number) => {
    setEmployeeData(prev => prev.map(data => 
      data.employee.id === employeeId 
        ? { 
            ...data, 
            deductions: { ...data.deductions, [deductionType]: value }
          }
        : data
    ));
  };

  const calculateStatutoryDeductions = (employee: Employee, grossPay: number) => {
    // EPF calculation (employee contribution 11%)
    const epfRate = (employee.epf_rate || 11) / 100;
    const epfContribution = Math.min(grossPay * epfRate, 5000 * epfRate);

    // SOCSO calculation (updated tiered system)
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
      else if (grossPay <= 1000) socsoContribution = 2.95;
      else if (grossPay <= 1500) socsoContribution = 4.35;
      else if (grossPay <= 2000) socsoContribution = 6.05;
      else if (grossPay <= 2500) socsoContribution = 7.75;
      else if (grossPay <= 3000) socsoContribution = 9.45;
      else if (grossPay <= 3500) socsoContribution = 11.15;
      else if (grossPay <= 4000) socsoContribution = 12.85;
      else socsoContribution = Math.min(grossPay * 0.005, 19.75);
    }

    // EIS calculation (employee contribution 0.2%)
    const eisRate = (employee.eis_rate || 0.2) / 100;
    const eisContribution = Math.min(grossPay * eisRate, 4000 * eisRate);

    // HRDC calculation (1%)
    const hrdcRate = (employee.hrdc_rate || 1) / 100;
    const hrdcContribution = grossPay * hrdcRate;

    return {
      epf: epfContribution,
      socso: socsoContribution,
      eis: eisContribution,
      hrdc: hrdcContribution
    };
  };

  const calculateTaxDeduction = (employee: Employee, taxableIncome: number) => {
    try {
      const taxData: EmployeeTaxData = {
        employeeId: employee.id,
        fullName: employee.full_name,
        icNumber: employee.ic_number || '',
        taxNumber: employee.tax_number || '',
        residencyStatus: employee.tax_exemption_status === 'resident' ? 'resident' : 'non-resident',
        basicSalary: employee.basic_salary,
        allowances: {},
        reliefs: {
          personal: 12000,
        }
      };

      const result = calculateMTDPCB(taxData, new Date().getMonth() + 1);
      return result.mtdCalculation.mtdAmount;
    } catch (error) {
      console.error('Error calculating tax for employee:', employee.full_name, error);
      return 0; // Return 0 if tax calculation fails
    }
  };

  const handleCalculate = async () => {
    console.log('Starting payroll calculation...');
    setIsCalculating(true);
    
    try {
      const entries: PayrollEntry[] = employeeData.map(data => {
        const { employee, commission, bonus, overtime_amount, allowances, deductions } = data;

        console.log(`Processing employee: ${employee.full_name}`);

        // Calculate gross pay
        const totalAllowances = Object.values(allowances).reduce((sum, amount) => sum + (amount || 0), 0);
        const gross_pay = (employee.basic_salary || 0) + commission + bonus + overtime_amount + totalAllowances;

        // Calculate statutory deductions
        const statutory = calculateStatutoryDeductions(employee, gross_pay);
        
        // Calculate tax deduction
        const mtd = calculateTaxDeduction(employee, gross_pay);

        const statutory_deductions = {
          ...statutory,
          mtd
        };

        // Calculate net pay
        const totalStatutoryDeductions = Object.values(statutory_deductions).reduce((sum, amount) => sum + (amount || 0), 0);
        const totalOtherDeductions = Object.values(deductions).reduce((sum, amount) => sum + (amount || 0), 0);
        const net_pay = gross_pay - totalStatutoryDeductions - totalOtherDeductions;

        return {
          employee_id: employee.id,
          employee_name: employee.full_name,
          department: employee.department,
          basic_salary: employee.basic_salary || 0,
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

      console.log('Calculation completed successfully', entries);
      onCalculationComplete(entries);
    } catch (error) {
      console.error('Error in payroll calculation:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  const formatInputValue = (value: number) => {
    return value === 0 ? '' : value.toString();
  };

  const parseInputValue = (value: string) => {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payroll Calculation</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {employeeData.map((data) => (
            <Card key={data.employee.id} className="p-4">
              <h3 className="font-medium text-lg mb-4">
                {data.employee.full_name} - {data.employee.department}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Basic Salary</Label>
                  <Input 
                    type="number" 
                    value={data.employee.basic_salary || 0}
                    disabled
                    className="bg-gray-100"
                  />
                </div>
                <div>
                  <Label>Commission</Label>
                  <Input 
                    type="number" 
                    value={formatInputValue(data.commission)}
                    onChange={(e) => updateEmployeeData(data.employee.id, 'commission', parseInputValue(e.target.value))}
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <Label>Bonus</Label>
                  <Input 
                    type="number" 
                    value={formatInputValue(data.bonus)}
                    onChange={(e) => updateEmployeeData(data.employee.id, 'bonus', parseInputValue(e.target.value))}
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <Label>Overtime Amount</Label>
                  <Input 
                    type="number" 
                    value={formatInputValue(data.overtime_amount)}
                    onChange={(e) => updateEmployeeData(data.employee.id, 'overtime_amount', parseInputValue(e.target.value))}
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Allowances */}
              <div className="mt-4">
                <h4 className="font-medium mb-2">Allowances</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {allowanceTypes.map((allowanceType) => (
                    <div key={allowanceType.id}>
                      <Label>{allowanceType.name}</Label>
                      <Input 
                        type="number" 
                        value={formatInputValue(data.allowances[allowanceType.name] || 0)}
                        onChange={(e) => updateEmployeeAllowance(data.employee.id, allowanceType.name, parseInputValue(e.target.value))}
                        placeholder="0.00"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Deductions */}
              <div className="mt-4">
                <h4 className="font-medium mb-2">Other Deductions</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Loan Deduction</Label>
                    <Input 
                      type="number" 
                      value={formatInputValue(data.deductions['loan'] || 0)}
                      onChange={(e) => updateEmployeeDeduction(data.employee.id, 'loan', parseInputValue(e.target.value))}
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label>Other Deduction</Label>
                    <Input 
                      type="number" 
                      value={formatInputValue(data.deductions['other'] || 0)}
                      onChange={(e) => updateEmployeeDeduction(data.employee.id, 'other', parseInputValue(e.target.value))}
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>
            </Card>
          ))}
          
          <div className="flex justify-end">
            <Button 
              onClick={handleCalculate} 
              disabled={isCalculating || employeeData.length === 0}
              size="lg"
            >
              {isCalculating ? 'Calculating...' : 'Calculate Payroll'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
