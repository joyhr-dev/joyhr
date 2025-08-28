import { supabase } from '@/integrations/supabase/client';
import { EmployeeAllowance, AllowanceType, AllowanceSummary } from '@/types/payroll';

export class AllowanceService {
  /**
   * Get all allowance types for a company
   */
  static async getAllowanceTypes(companyId: string): Promise<AllowanceType[]> {
    try {
      console.log('🔍 Fetching allowance types for company:', companyId);
      
      // First, let's check what's in the table without filters
      const { data: allData, error: allError } = await supabase
        .from('allowance_types')
        .select('*');
      
      console.log('📊 All allowance types in table:', { allData, allError });
      
      // Now try with company filter
      const { data, error } = await supabase
        .from('allowance_types')
        .select('*')
        .eq('company_id', companyId)
        .eq('is_active', true)
        .order('name');

      console.log('📊 Filtered allowance types query result:', { data, error });
      console.log('🔍 Query filters applied: company_id =', companyId, 'is_active = true');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching allowance types:', error);
      throw error;
    }
  }

  /**
   * Add a new allowance type
   */
  static async addAllowanceType(allowanceType: Omit<AllowanceType, 'id' | 'created_at' | 'updated_at'>): Promise<AllowanceType> {
    try {
      console.log('🔍 Adding allowance type:', allowanceType);
      
      const { data, error } = await supabase
        .from('allowance_types')
        .insert(allowanceType)
        .select()
        .single();

      console.log('📊 Add allowance type result:', { data, error });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error adding allowance type:', error);
      throw error;
    }
  }

  /**
   * Update an existing allowance type
   */
  static async updateAllowanceType(id: string, updates: Partial<AllowanceType>): Promise<AllowanceType> {
    try {
      const { data, error } = await supabase
        .from('allowance_types')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating allowance type:', error);
      throw error;
    }
  }

  /**
   * Delete an allowance type
   */
  static async deleteAllowanceType(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('allowance_types')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting allowance type:', error);
      throw error;
    }
  }

  /**
   * Get employee allowances for a specific employee
   */
  static async getEmployeeAllowances(employeeId: string): Promise<EmployeeAllowance[]> {
    try {
      const { data, error } = await supabase
        .from('employee_allowances')
        .select(`
          *,
          allowance_types (
            name,
            description,
            is_taxable,
            include_in_epf,
            include_in_socso,
            include_in_eis,
            include_in_hrdc
          )
        `)
        .eq('employee_id', employeeId)
        .eq('is_active', true)
        .order('effective_date', { ascending: false });

      if (error) throw error;

      // Transform the data to match our interface
      return (data || []).map(item => ({
        id: item.id,
        employee_id: item.employee_id,
        company_id: item.company_id,
        allowance_type_id: item.allowance_type_id,
        allowance_type_name: item.allowance_types?.name || '',
        amount: item.amount,
        effective_date: item.effective_date,
        end_date: item.end_date,
        is_active: item.is_active,
        notes: item.notes,
        created_at: item.created_at,
        updated_at: item.updated_at
      }));
    } catch (error) {
      console.error('Error fetching employee allowances:', error);
      throw error;
    }
  }

  /**
   * Add a new employee allowance
   */
  static async addEmployeeAllowance(allowance: Omit<EmployeeAllowance, 'id' | 'created_at' | 'updated_at'>): Promise<EmployeeAllowance> {
    try {
      const { data, error } = await supabase
        .from('employee_allowances')
        .insert({
          employee_id: allowance.employee_id,
          company_id: allowance.company_id,
          allowance_type_id: allowance.allowance_type_id,
          amount: allowance.amount,
          effective_date: allowance.effective_date,
          end_date: allowance.end_date,
          is_active: allowance.is_active,
          notes: allowance.notes
        })
        .select()
        .single();

      if (error) throw error;

      // Fetch the allowance type name
      const { data: typeData } = await supabase
        .from('allowance_types')
        .select('name')
        .eq('id', allowance.allowance_type_id)
        .single();

      return {
        ...data,
        allowance_type_name: typeData?.name || ''
      };
    } catch (error) {
      console.error('Error adding employee allowance:', error);
      throw error;
    }
  }

  /**
   * Update an existing employee allowance
   */
  static async updateEmployeeAllowance(id: string, updates: Partial<EmployeeAllowance>): Promise<EmployeeAllowance> {
    try {
      const { data, error } = await supabase
        .from('employee_allowances')
        .update({
          amount: updates.amount,
          effective_date: updates.effective_date,
          end_date: updates.end_date,
          is_active: updates.is_active,
          notes: updates.notes,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      // Fetch the allowance type name
      const { data: typeData } = await supabase
        .from('allowance_types')
        .select('name')
        .eq('id', data.allowance_type_id)
        .single();

      return {
        ...data,
        allowance_type_name: typeData?.name || ''
      };
    } catch (error) {
      console.error('Error updating employee allowance:', error);
      throw error;
    }
  }

  /**
   * Delete an employee allowance
   */
  static async deleteEmployeeAllowance(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('employee_allowances')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting employee allowance:', error);
      throw error;
    }
  }

  /**
   * Get allowance summary for an employee (total and breakdown)
   */
  static async getAllowanceSummary(employeeId: string): Promise<AllowanceSummary> {
    try {
      const allowances = await this.getEmployeeAllowances(employeeId);
      
      let totalAmount = 0;
      const breakdown: AllowanceSummary['breakdown'] = {};

      for (const allowance of allowances) {
        totalAmount += allowance.amount;
        
        // Get allowance type details
        const { data: typeData } = await supabase
          .from('allowance_types')
          .select('*')
          .eq('id', allowance.allowance_type_id)
          .single();

        if (typeData) {
          breakdown[allowance.allowance_type_id] = {
            name: typeData.name,
            amount: allowance.amount,
            is_taxable: typeData.is_taxable,
            include_in_epf: typeData.include_in_epf,
            include_in_socso: typeData.include_in_socso,
            include_in_eis: typeData.include_in_eis,
            include_in_hrdc: typeData.include_in_hrdc
          };
        }
      }

      return {
        total_amount: totalAmount,
        breakdown
      };
    } catch (error) {
      console.error('Error getting allowance summary:', error);
      throw error;
    }
  }

  /**
   * Get company-wide allowance report
   */
  static async getCompanyAllowanceReport(companyId: string, year?: number): Promise<any[]> {
    try {
      const currentYear = year || new Date().getFullYear();
      
      const { data, error } = await supabase
        .from('employee_allowances')
        .select(`
          *,
          employees (
            full_name,
            employee_id,
            department
          ),
          allowance_types (
            name,
            description
          )
        `)
        .eq('company_id', companyId)
        .gte('effective_date', `${currentYear}-01-01`)
        .lte('effective_date', `${currentYear}-12-31`)
        .eq('is_active', true)
        .order('employees(full_name)');

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('Error getting company allowance report:', error);
      throw error;
    }
  }

  /**
   * Export allowance data to CSV format
   */
  static async exportAllowanceReport(companyId: string, year?: number): Promise<string> {
    try {
      const data = await this.getCompanyAllowanceReport(companyId, year);
      
      // Create CSV headers
      const headers = [
        'Employee ID',
        'Employee Name',
        'Department',
        'Allowance Type',
        'Amount',
        'Effective Date',
        'End Date',
        'Notes'
      ];

      // Create CSV rows
      const rows = data.map(item => [
        item.employees?.employee_id || '',
        item.employees?.full_name || '',
        item.employees?.department || '',
        item.allowance_types?.name || '',
        item.amount,
        item.effective_date,
        item.end_date || '',
        item.notes || ''
      ]);

      // Combine headers and rows
      const csvContent = [headers, ...rows]
        .map(row => row.map(cell => `"${cell}"`).join(','))
        .join('\n');

      return csvContent;
    } catch (error) {
      console.error('Error exporting allowance report:', error);
      throw error;
    }
  }
}
