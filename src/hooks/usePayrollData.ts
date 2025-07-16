
import { useState, useCallback } from 'react';
import { Employee, PayrollEntry, EmployeePayrollData } from '@/types/payroll';
import { calculatePayroll } from '@/utils/payroll-calculations';

export const usePayrollData = () => {
  const [employeeData, setEmployeeData] = useState<EmployeePayrollData[]>([]);
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntry[]>([]);
  const [isCalculating, setIsCalculating] = useState(false);

  const initializeEmployeeData = useCallback((employees: Employee[]) => {
    const initialData = employees.map(employee => ({
      employee,
      commission: 0,
      bonus: 0,
      overtime_amount: 0,
      allowances: {},
      deductions: {}
    }));
    setEmployeeData(initialData);
  }, []);

  const updateEmployeeField = useCallback((employeeId: string, field: string, value: number) => {
    setEmployeeData(prev => prev.map(data => 
      data.employee.id === employeeId 
        ? { ...data, [field]: value }
        : data
    ));
  }, []);

  const updateEmployeeAllowance = useCallback((employeeId: string, allowanceType: string, value: number) => {
    setEmployeeData(prev => prev.map(data => 
      data.employee.id === employeeId 
        ? { 
            ...data, 
            allowances: { ...data.allowances, [allowanceType]: value }
          }
        : data
    ));
  }, []);

  const updateEmployeeDeduction = useCallback((employeeId: string, deductionType: string, value: number) => {
    setEmployeeData(prev => prev.map(data => 
      data.employee.id === employeeId 
        ? { 
            ...data, 
            deductions: { ...data.deductions, [deductionType]: value }
          }
        : data
    ));
  }, []);

  const calculateAllPayroll = useCallback(async (useEnhancedEpfForBonus: boolean = false) => {
    setIsCalculating(true);
    
    try {
      console.log('🚀 Starting payroll calculation for', employeeData.length, 'employees');
      console.log('📋 Using enhanced EPF for bonus:', useEnhancedEpfForBonus);
      
      const entries: PayrollEntry[] = [];
      
      for (const data of employeeData) {
        const { employee, commission, bonus, overtime_amount, allowances, deductions } = data;
        
        console.log(`💼 Calculating payroll for ${employee.full_name}:`, {
          basicSalary: employee.basic_salary,
          commission,
          bonus,
          overtimeAmount: overtime_amount,
          taxCategory: employee.tax_category,
          employeeCategory: employee.employee_category,
          residentStatus: employee.resident_status
        });

        // Use employee's permanent tax settings - no duplicates
        const calculation = await calculatePayroll({
          basicSalary: employee.basic_salary || 0,
          commission,
          bonus,
          overtimeAmount: overtime_amount,
          allowances,
          deductions,
          nationality: employee.nationality || 'Malaysian',
          dateOfBirth: employee.date_of_birth || '',
          epfRate: employee.epf_rate,
          eisRate: employee.eis_rate,
          hrdcRate: employee.hrdc_rate,
          socsoCategory: employee.socso_category,
          useEnhancedEpfForBonus,
          employeeId: employee.id
        });

        entries.push({
          employee_id: employee.id,
          employee_name: employee.full_name,
          department: employee.department,
          basic_salary: employee.basic_salary || 0,
          commission,
          bonus,
          overtime_amount,
          allowances,
          deductions,
          statutory_deductions: calculation.statutoryDeductions,
          gross_pay: calculation.grossPay,
          net_pay: calculation.netPay,
          useEnhancedEpfForBonus
        });

        console.log(`✅ Completed calculation for ${employee.full_name}:`, {
          grossPay: calculation.grossPay,
          netPay: calculation.netPay,
          mtd: calculation.statutoryDeductions.mtd
        });
      }

      console.log('🎯 Payroll calculation completed for all employees');
      setPayrollEntries(entries);
      return entries;
    } catch (error) {
      console.error('❌ Error calculating payroll:', error);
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
    calculateAllPayroll,
    setPayrollEntries
  };
};
