
import { supabase } from "@/integrations/supabase/client";
import { Employee, AllowanceType, PayrollRun, PayrollEntry } from "@/types/payroll";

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
      ytd_salary: emp.ytd_salary,
      ytd_mtd: emp.ytd_mtd,
      months_worked: emp.months_worked
    }));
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
}
