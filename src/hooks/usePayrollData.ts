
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
        
        // Calculate statutory deductions (this will include Python MTD calculation)
        const statutoryDeductions = await calculateStatutoryDeductions({
          grossPay,
          basicSalary: data.employee.basic_salary,
          employee: data.employee,
          useEnhancedEpfForBonus,
          bonusAmount: data.bonus
        });
        
        console.log(`💰 Statutory deductions for ${data.employee.full_name}:`, statutoryDeductions);
        console.log(`🔍 Python MTD result: ${statutoryDeductions.mtd}`);
        
        // Extract the actual MTD final value from Python response
        let finalMtdValue = statutoryDeductions.mtd;
        if (statutoryDeductions.python_response) {
          // Try to get mtd_final from Python response
          finalMtdValue = statutoryDeductions.python_response.mtd_final || 
                         statutoryDeductions.python_response.monthly_mtd ||
                         statutoryDeductions.mtd;
          console.log(`✅ Using Python MTD final value: ${finalMtdValue}`);
        }
        
        // Calculate net pay with the correct MTD value
        const totalOtherDeductions = Object.values(data.deductions).reduce((sum, val) => sum + (Number(val) || 0), 0);
        const netPay = grossPay - (
          statutoryDeductions.epf +
          statutoryDeductions.socso +
          statutoryDeductions.eis +
          statutoryDeductions.hrdc +
          finalMtdValue +
          totalOtherDeductions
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
          statutory_deductions: {
            ...statutoryDeductions,
            mtd: finalMtdValue // Ensure we use the correct MTD value
          },
          gross_pay: grossPay,
          net_pay: netPay,
          useEnhancedEpfForBonus,
          tax_category: data.employee.tax_category,
          employee_category: data.employee.employee_category,
          // Store Python response and calculation details
          python_response: statutoryDeductions.python_response,
          python_calculation_details: statutoryDeductions.python_response ? {
            p_reg: statutoryDeductions.python_response.p_reg || 0,
            p_reg_annual: statutoryDeductions.python_response.p_reg_annual || 0,
            mtd_current: statutoryDeductions.python_response.mtd_current || 0,
            pcb_A: statutoryDeductions.python_response.pcb_A || 0,
            pcb_B: statutoryDeductions.python_response.pcb_B || 0,
            p_add: statutoryDeductions.python_response.p_add || 0,
            p_add_annual: statutoryDeductions.python_response.p_add_annual || 0,
            pcb_C: statutoryDeductions.python_response.pcb_C || 0,
            mtd_final: finalMtdValue,
            K: statutoryDeductions.python_response.K || 0,
            K1: statutoryDeductions.python_response.K1 || 0,
            K2: statutoryDeductions.python_response.K2 || 0,
          } : undefined
        };
        
        console.log(`📊 Final entry for ${data.employee.full_name}:`, {
          gross_pay: entry.gross_pay,
          mtd: entry.statutory_deductions.mtd,
          net_pay: entry.net_pay
        });
        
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
