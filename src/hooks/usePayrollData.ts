
import { useState, useCallback } from 'react';
import { Employee, EmployeePayrollData, PayrollEntry } from '@/types/payroll';
import { calculateGrossPay } from '@/utils/payroll/gross-pay-calculator';
import { calculateStatutoryDeductions } from '@/utils/payroll/statutory-deductions';

export const usePayrollData = () => {
  const [employeeData, setEmployeeData] = useState<EmployeePayrollData[]>([]);
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntry[]>([]);
  const [isCalculating, setIsCalculating] = useState(false);

  const initializeEmployeeData = useCallback((employees: Employee[]) => {
    const initialData: EmployeePayrollData[] = employees.map(employee => ({
      employee,
      employee_id: employee.employee_id,
      employee_name: employee.full_name,
      department: employee.department || '',
      basic_salary: employee.basic_salary,
      commission: 0,
      bonus: 0,
      overtime_hours: 0,
      overtime_rate: employee.overtime_rate || 0,
      overtime_amount: 0,
      allowances: {},
      deductions: {},
      gross_pay: employee.basic_salary,
      statutory_deductions: {
        epf: 0,
        socso: 0,
        eis: 0,
        hrdc: 0,
        mtd: 0
      },
      net_pay: employee.basic_salary
    }));
    setEmployeeData(initialData);
  }, []);

  const updateEmployeeField = useCallback((employeeId: string, field: string, value: number) => {
    setEmployeeData(prevData => 
      prevData.map(data => 
        data.employee.id === employeeId ? { ...data, [field]: value } : data
      )
    );
  }, []);

  const updateEmployeeAllowance = useCallback((employeeId: string, allowanceType: string, value: number) => {
    setEmployeeData(prevData => 
      prevData.map(data => 
        data.employee.id === employeeId 
          ? { ...data, allowances: { ...data.allowances, [allowanceType]: value } }
          : data
      )
    );
  }, []);

  const updateEmployeeDeduction = useCallback((employeeId: string, deductionType: string, value: number) => {
    setEmployeeData(prevData => 
      prevData.map(data => 
        data.employee.id === employeeId 
          ? { ...data, deductions: { ...data.deductions, [deductionType]: value } }
          : data
      )
    );
  }, []);

  const calculateAllPayroll = useCallback(async (useEnhancedEpfForBonus: boolean = false) => {
    setIsCalculating(true);
    
    try {
      const calculatedEntries: PayrollEntry[] = [];
      
      for (const data of employeeData) {
        const grossPay = calculateGrossPay({
          basicSalary: data.employee.basic_salary,
          commission: data.commission,
          bonus: data.bonus,
          overtimeAmount: data.overtime_amount,
          allowances: data.allowances
        });
        
        // Use the correct function signature with StatutoryCalculationInput
        const statutoryDeductions = await calculateStatutoryDeductions({
          grossPay,
          basicSalary: data.employee.basic_salary,
          employee: data.employee,
          useEnhancedEpfForBonus,
          bonusAmount: data.bonus
        });
        
        const netPay = grossPay - (
          statutoryDeductions.epf +
          statutoryDeductions.socso +
          statutoryDeductions.eis +
          statutoryDeductions.hrdc +
          statutoryDeductions.mtd +
          Object.values(data.deductions).reduce((sum, val) => sum + (Number(val) || 0), 0)
        );
        
        const entry: PayrollEntry = {
          employee_id: data.employee.id,
          employee_name: data.employee.full_name,
          department: data.employee.department || '',
          basic_salary: data.employee.basic_salary,
          commission: data.commission,
          bonus: data.bonus,
          overtime_hours: data.overtime_hours,
          overtime_rate: data.overtime_rate,
          overtime_amount: data.overtime_amount,
          allowances: data.allowances || {},
          deductions: data.deductions || {},
          statutory_deductions: statutoryDeductions,
          gross_pay: grossPay,
          net_pay: netPay,
          useEnhancedEpfForBonus,
          tax_category: data.employee.tax_category,
          employee_category: data.employee.employee_category,
          // Include Python response if available
          python_response: statutoryDeductions.python_response
        };
        
        calculatedEntries.push(entry);
      }
      
      setPayrollEntries(calculatedEntries);
      return calculatedEntries;
    } catch (error) {
      console.error('Error calculating payroll:', error);
      throw error;
    } finally {
      setIsCalculating(false);
    }
  }, [employeeData]);

  return {
    employeeData,
    payrollEntries,
    isCalculating,
    initializeEmployeeData,
    updateEmployeeField,
    updateEmployeeAllowance,
    updateEmployeeDeduction,
    calculateAllPayroll
  };
};
