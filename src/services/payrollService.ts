
import { supabase } from "@/integrations/supabase/client";
import { PayrollRun, PayrollEntry, PythonCalculationDetails } from "@/types/payroll";

export class PayrollService {
  static async createPayrollRun(params: {
    company_id: string;
    run_name: string;
    pay_period_start: string;
    pay_period_end: string;
    pay_date: string;
    created_by: string;
    notes?: string;
  }): Promise<PayrollRun> {
    const { data, error } = await supabase
      .from('payroll_runs')
      .insert({
        company_id: params.company_id,
        run_name: params.run_name,
        pay_period_start: params.pay_period_start,
        pay_period_end: params.pay_period_end,
        pay_date: params.pay_date,
        status: 'draft' as const,
        created_by: params.created_by,
        notes: params.notes || '',
        // Initialize totals to 0 - these will be updated when entries are added
        total_employees: 0,
        total_gross_pay: 0,
        total_net_pay: 0,
        total_deductions: 0
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating payroll run:', error);
      throw error;
    }

    // Transform the data to match PayrollRun interface
    return {
      id: data.id,
      company_id: data.company_id,
      run_name: data.run_name,
      pay_period_start: data.pay_period_start,
      pay_period_end: data.pay_period_end,
      pay_date: data.pay_date || params.pay_date,
      status: data.status as 'draft' | 'calculated' | 'approved' | 'paid',
      total_employees: data.total_employees || 0,
      total_gross_pay: data.total_gross_pay || 0,
      total_net_pay: data.total_net_pay || 0,
      total_deductions: data.total_deductions || 0,
      created_by: data.created_by,
      created_at: data.created_at,
      updated_at: data.updated_at,
      notes: data.notes || ''
    };
  }

  static async getPayrollRuns(company_id: string): Promise<PayrollRun[]> {
    const { data, error } = await supabase
      .from('payroll_runs')
      .select('*')
      .eq('company_id', company_id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching payroll runs:', error);
      throw error;
    }

    // Transform the data to match PayrollRun interface
    return (data || []).map(item => ({
      id: item.id,
      company_id: item.company_id,
      run_name: item.run_name,
      pay_period_start: item.pay_period_start,
      pay_period_end: item.pay_period_end,
      pay_date: item.pay_date || '',
      status: item.status as 'draft' | 'calculated' | 'approved' | 'paid',
      total_employees: item.total_employees || 0,
      total_gross_pay: item.total_gross_pay || 0,
      total_net_pay: item.total_net_pay || 0,
      total_deductions: item.total_deductions || 0,
      created_by: item.created_by,
      created_at: item.created_at,
      updated_at: item.updated_at,
      notes: item.notes || ''
    }));
  }

  static async getPayrollRun(id: string): Promise<PayrollRun | null> {
    const { data, error } = await supabase
      .from('payroll_runs')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching payroll run:', error);
      return null;
    }

    // Transform the data to match PayrollRun interface
    return {
      id: data.id,
      company_id: data.company_id,
      run_name: data.run_name,
      pay_period_start: data.pay_period_start,
      pay_period_end: data.pay_period_end,
      pay_date: data.pay_date || '',
      status: data.status as 'draft' | 'calculated' | 'approved' | 'paid',
      total_employees: data.total_employees || 0,
      total_gross_pay: data.total_gross_pay || 0,
      total_net_pay: data.total_net_pay || 0,
      total_deductions: data.total_deductions || 0,
      created_by: data.created_by,
      created_at: data.created_at,
      updated_at: data.updated_at,
      notes: data.notes || ''
    };
  }

  static async updatePayrollRun(id: string, updates: Partial<PayrollRun>): Promise<PayrollRun> {
    const { data, error } = await supabase
      .from('payroll_runs')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating payroll run:', error);
      throw error;
    }

    // Transform the data to match PayrollRun interface
    return {
      id: data.id,
      company_id: data.company_id,
      run_name: data.run_name,
      pay_period_start: data.pay_period_start,
      pay_period_end: data.pay_period_end,
      pay_date: data.pay_date || '',
      status: data.status as 'draft' | 'calculated' | 'approved' | 'paid',
      total_employees: data.total_employees || 0,
      total_gross_pay: data.total_gross_pay || 0,
      total_net_pay: data.total_net_pay || 0,
      total_deductions: data.total_deductions || 0,
      created_by: data.created_by,
      created_at: data.created_at,
      updated_at: data.updated_at,
      notes: data.notes || ''
    };
  }

  static async deletePayrollRun(id: string): Promise<void> {
    const { error } = await supabase
      .from('payroll_runs')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting payroll run:', error);
      throw error;
    }
  }

  static async savePayrollEntries(runId: string, entries: PayrollEntry[]): Promise<void> {
    // First, delete existing entries for this run
    await supabase
      .from('payroll_entries')
      .delete()
      .eq('payroll_run_id', runId);

    // Insert new entries - convert TypeScript types to database-compatible JSON
    const { error } = await supabase
      .from('payroll_entries')
      .insert(
        entries.map(entry => ({
          payroll_run_id: runId,
          employee_id: entry.employee_id,
          employee_name: entry.employee_name,
          department: entry.department,
          basic_salary: entry.basic_salary,
          commission: entry.commission,
          bonus: entry.bonus,
          overtime_hours: entry.overtime_hours,
          overtime_rate: entry.overtime_rate,
          overtime_amount: entry.overtime_amount,
          allowances: entry.allowances as any, // Convert to JSON
          deductions: entry.deductions as any, // Convert to JSON
          statutory_deductions: entry.statutory_deductions as any, // Convert to JSON
          gross_pay: entry.gross_pay,
          net_pay: entry.net_pay,
          tax_category: entry.tax_category,
          employee_category: entry.employee_category,
          python_calculation_details: entry.python_calculation_details as any // Convert to JSON
        }))
      );

    if (error) {
      console.error('Error saving payroll entries:', error);
      throw error;
    }

    // Update payroll run totals
    const totals = entries.reduce((acc, entry) => ({
      total_employees: acc.total_employees + 1,
      total_gross_pay: acc.total_gross_pay + entry.gross_pay,
      total_net_pay: acc.total_net_pay + entry.net_pay,
      total_deductions: acc.total_deductions + (
        entry.statutory_deductions.epf +
        entry.statutory_deductions.socso +
        entry.statutory_deductions.eis +
        entry.statutory_deductions.hrdc +
        entry.statutory_deductions.mtd +
        Object.values(entry.deductions).reduce((sum, val) => sum + val, 0)
      )
    }), {
      total_employees: 0,
      total_gross_pay: 0,
      total_net_pay: 0,
      total_deductions: 0
    });

    await this.updatePayrollRun(runId, totals);
  }

  static async getPayrollEntries(runId: string): Promise<PayrollEntry[]> {
    const { data, error } = await supabase
      .from('payroll_entries')
      .select('*')
      .eq('payroll_run_id', runId)
      .order('employee_name');

    if (error) {
      console.error('Error fetching payroll entries:', error);
      throw error;
    }

    // Transform the data to match PayrollEntry interface with proper type handling
    return (data || []).map(item => ({
      id: item.id,
      employee_id: item.employee_id,
      employee_name: item.employee_name || '',
      department: item.department || '',
      basic_salary: item.basic_salary,
      commission: item.commission,
      bonus: item.bonus,
      overtime_hours: item.overtime_hours || 0,
      overtime_rate: item.overtime_rate || 0,
      overtime_amount: item.overtime_amount || 0,
      allowances: this.parseJsonField(item.allowances, {}),
      deductions: this.parseJsonField(item.deductions, {}),
      statutory_deductions: this.parseJsonField(item.statutory_deductions, {
        epf: 0,
        socso: 0,
        eis: 0,
        hrdc: 0,
        mtd: 0
      }),
      gross_pay: item.gross_pay,
      net_pay: item.net_pay,
      tax_category: item.tax_category,
      employee_category: item.employee_category,
      python_calculation_details: this.parseJsonField(item.python_calculation_details, undefined) as PythonCalculationDetails | undefined
    }));
  }

  // Helper method to safely parse JSON fields
  private static parseJsonField(value: any, defaultValue: any) {
    if (value === null || value === undefined) {
      return defaultValue;
    }
    
    if (typeof value === 'object') {
      return value;
    }
    
    try {
      return JSON.parse(value);
    } catch {
      return defaultValue;
    }
  }
}
