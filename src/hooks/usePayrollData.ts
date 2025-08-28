
import { useState, useCallback } from 'react';
import { Employee, EmployeePayrollData, PayrollEntry, AdditionalIncomeEntry } from '@/types/payroll';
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
      additional_income: [], // Initialize empty additional income array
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

  // New function to update additional income
  const updateEmployeeAdditionalIncome = useCallback((employeeId: string, additionalIncome: AdditionalIncomeEntry[]) => {
    setEmployeeData(prevData => 
      prevData.map(data => 
        data.employee.id === employeeId 
          ? { ...data, additional_income: additionalIncome }
          : data
      )
    );
  }, []);

  // Helper function to calculate total additional income for an employee
  const calculateTotalAdditionalIncome = useCallback((additionalIncome: AdditionalIncomeEntry[]): number => {
    return additionalIncome.reduce((sum, entry) => sum + entry.amount, 0);
  }, []);

  const calculateAllPayroll = useCallback(async (
    useEnhancedEpfForBonus: boolean = false,
    selectedPayrollMonth?: number,
    selectedPayrollYear?: number
  ) => {
    setIsCalculating(true);

    try {
      const entries: PayrollEntry[] = [];

      for (const data of employeeData) {
        console.log(`🔍 Processing employee: ${data.employee.full_name}`);
        
        // Calculate total additional income from the new structure
        const totalAdditionalIncome = calculateTotalAdditionalIncome(data.additional_income);
        console.log(`💰 Total additional income: RM ${totalAdditionalIncome.toFixed(2)}`);
        
        // For backward compatibility, also include legacy bonus and commission
        const legacyAdditionalIncome = (data.bonus || 0) + (data.commission || 0);
        const totalCombinedAdditionalIncome = totalAdditionalIncome + legacyAdditionalIncome;
        console.log(`💰 Legacy additional income: RM ${legacyAdditionalIncome.toFixed(2)}`);
        console.log(`💰 Total combined additional income: RM ${totalCombinedAdditionalIncome.toFixed(2)}`);

        // Calculate gross pay including all additional income
        const grossPay = data.basic_salary + data.overtime_amount + 
          Object.values(data.allowances).reduce((sum, val) => sum + (val || 0), 0) + 
          totalCombinedAdditionalIncome;

        console.log(`📊 Gross pay calculation: Basic (${data.basic_salary}) + Overtime (${data.overtime_amount}) + Allowances (${Object.values(data.allowances).reduce((sum, val) => sum + (val || 0), 0)}) + Additional Income (${totalCombinedAdditionalIncome}) = ${grossPay}`);

        // Calculate statutory deductions with the combined additional income
        const statutoryDeductions = await calculateStatutoryDeductions({
          grossPay,
          basicSalary: data.basic_salary,
          employee: data.employee,
          useEnhancedEpfForBonus,
          bonusAmount: totalCombinedAdditionalIncome, // Pass combined additional income
          selectedPayrollMonth,
          selectedPayrollYear
        });

        // Extract the actual MTD final value from Python response
        let finalMtdValue = statutoryDeductions.mtd;
        if (statutoryDeductions.python_response) {
                // Try to get final_mtd from Python response (Python server returns 'final_mtd')
      finalMtdValue = statutoryDeductions.python_response.final_mtd ||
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
          basic_salary: data.basic_salary,
          commission: data.commission, // Keep for backward compatibility
          bonus: data.bonus, // Keep for backward compatibility
          overtime_hours: data.overtime_hours,
          overtime_rate: data.overtime_rate,
          overtime_amount: data.overtime_amount,
          allowances: data.allowances || {},
          deductions: data.deductions || {},
          additional_income: data.additional_income, // Include new additional income structure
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
            K2: statutoryDeductions.python_response.K2 || 0
          } : undefined
        };

        console.log(`📊 Final entry for ${data.employee.full_name}:`, {
          gross_pay: entry.gross_pay,
          additional_income_total: totalCombinedAdditionalIncome,
          mtd: entry.statutory_deductions.mtd,
          net_pay: entry.net_pay
        });

        entries.push(entry);
      }

      setPayrollEntries(entries);
      return entries;

    } catch (error) {
      console.error('❌ Error calculating payroll:', error);
      throw error;
    } finally {
      setIsCalculating(false);
    }
  }, [employeeData, calculateTotalAdditionalIncome]);

  return {
    employeeData,
    payrollEntries,
    isCalculating,
    initializeEmployeeData,
    updateEmployeeField,
    updateEmployeeAllowance,
    updateEmployeeDeduction,
    updateEmployeeAdditionalIncome, // New function
    calculateAllPayroll
  };
};
