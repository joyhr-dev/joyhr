
import { supabase } from "@/integrations/supabase/client";
import { Employee, AllowanceType, PayrollRun, PayrollEntry } from "@/types/payroll";
import { EnhancedMTDService } from "./payroll/enhanced-mtd-service";

export class PayrollService {
  static async getEmployees(companyId: string): Promise<Employee[]> {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('company_id', companyId)
      .order('full_name');

    if (error) throw error;
    
    // Map the database result to our Employee interface
    return (data || []).map(emp => ({
      id: emp.id,
      employee_id: emp.employee_id || '',
      full_name: emp.full_name,
      basic_salary: emp.basic_salary || 0,
      department: emp.department,
      job_title: emp.job_title,
      employment_type: emp.employment_type || '',
      email: emp.email || '',
      date_of_birth: emp.date_of_birth,
      nationality: emp.nationality,
      epf_rate: emp.epf_rate,
      socso_category: emp.socso_category,
      eis_rate: emp.eis_rate,
      hrdc_rate: emp.hrdc_rate,
      tax_exemption_status: emp.tax_exemption_status,
      ic_number: emp.ic_number,
      tax_number: emp.tax_number,
      epf_category: emp.epf_category,
      epf_age_group: emp.epf_age_group,
      epf_category_override: emp.epf_category_override,
      tax_category: (emp.tax_category as 'KA1' | 'KA2' | 'KA3') || 'KA1',
      children_count: emp.children_count,
      is_disabled: emp.is_disabled,
      spouse_is_disabled: emp.spouse_is_disabled,
      resident_status: (emp.resident_status as 'resident' | 'non_resident') || 'resident',
      special_category: emp.special_category as 'REP' | 'KNOWLEDGE_WORKER' | null,
      
      // YTD fields - these will be fetched from the new YTD tracking table when needed
      ytd_salary: emp.ytd_salary || 0,
      ytd_mtd: emp.ytd_mtd || 0,
      months_worked: emp.months_worked || 0
    }));
  }

  /**
   * Get employee with enhanced YTD tracking data
   */
  static async getEmployeeWithYTDTracking(
    employeeId: string, 
    year: number = new Date().getFullYear()
  ) {
    return await EnhancedMTDService.getEmployeeWithYTDData(employeeId, year);
  }

  /**
   * Get employees with YTD tracking data for a company
   */
  static async getEmployeesWithYTDTracking(
    companyId: string, 
    year: number = new Date().getFullYear()
  ) {
    try {
      const employees = await this.getEmployees(companyId);
      const enhancedEmployees = [];

      for (const employee of employees) {
        const enhancedEmployee = await EnhancedMTDService.getEmployeeWithYTDData(employee.id, year);
        if (enhancedEmployee) {
          enhancedEmployees.push(enhancedEmployee);
        }
      }

      return enhancedEmployees;
    } catch (error) {
      console.error('Error fetching employees with YTD tracking:', error);
      throw error;
    }
  }

  static async getAllowanceTypes(companyId: string): Promise<AllowanceType[]> {
    const { data, error } = await supabase
      .from('allowance_types')
      .select('*')
      .eq('company_id', companyId)
      .eq('is_active', true);

    if (error) throw error;
    return data || [];
  }

  static async createPayrollRun(runData: Omit<PayrollRun, 'id' | 'created_at' | 'updated_at'>): Promise<PayrollRun> {
    const { data, error } = await supabase
      .from('payroll_runs')
      .insert(runData)
      .select()
      .single();

    if (error) throw error;
    
    // Type assertion to ensure the status field matches our PayrollRun type
    return {
      ...data,
      status: data.status as PayrollRun['status']
    };
  }

  static async savePayrollEntries(entries: (Omit<PayrollEntry, 'employee_name' | 'department'> & { payroll_run_id: string })[]): Promise<void> {
    const { error } = await supabase
      .from('payroll_entries')
      .insert(entries);

    if (error) throw error;
  }

  static async updatePayrollRunStatus(runId: string, status: PayrollRun['status']): Promise<void> {
    const { error } = await supabase
      .from('payroll_runs')
      .update({ status })
      .eq('id', runId);

    if (error) throw error;
  }

  /**
   * Update YTD tracking data after payroll processing
   */
  static async updateEmployeeYTDTracking(
    employeeId: string,
    year: number,
    companyId: string,
    updates: {
      ytd_income?: number;
      ytd_epf_employee?: number;
      ytd_epf_employer?: number;
      ytd_mtd?: number;
      ytd_zakat?: number;
      months_worked?: number;
    }
  ): Promise<boolean> {
    try {
      const ytdData = await EnhancedMTDService.getOrCreateYTDTracking(employeeId, year, companyId);
      if (!ytdData) {
        console.error('Failed to get or create YTD tracking record');
        return false;
      }

      return await EnhancedMTDService.updateYTDTracking(ytdData.id, updates);
    } catch (error) {
      console.error('Error updating employee YTD tracking:', error);
      return false;
    }
  }
}
