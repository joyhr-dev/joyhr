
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
    return data || [];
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
