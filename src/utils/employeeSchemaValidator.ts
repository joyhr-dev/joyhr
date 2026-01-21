import type { Employee } from '@/hooks/useEmployeeData';

/**
 * Valid employee columns based on the database schema
 * This whitelist ensures only valid columns are sent to the database
 */
const VALID_EMPLOYEE_COLUMNS = [
  'id',
  'employee_id',
  'full_name',
  'ic_number',
  'passport_number',
  'date_of_birth',
  'gender',
  'nationality',
  'marital_status',
  'race',
  'religion',
  'job_title',
  'department',
  'start_date',
  'employment_type',
  'employment_status',
  'end_date',
  'probation_period',
  'reporting_manager',
  'work_location',
  'epf_number',
  'socso_number',
  'eis_number',
  'tax_number',
  'address',
  'city',
  'state',
  'postcode',
  'phone',
  'email',
  'emergency_contact_name',
  'emergency_contact_relation',
  'emergency_contact_phone',
  'bank_name',
  'account_number',
  'basic_salary',
  'allowances',
  'created_by',
  'created_at',
  'updated_at',
  'epf_category',
  'epf_age_group',
  'epf_category_override',
  'epf_rate',
  'eis_rate',
  'hrdc_rate',
  'socso_category',
  'tax_exemption_status',
  'epf_registration_date',
  'statutory_notes',
  'company_id',
  'ytd_salary',
  'ytd_mtd',
  'months_worked',
  'is_married',
  'spouse_is_working',
  'number_of_children',
  'children_u18',
  'children_studying_8k',
  'disabled_children',
  'disabled_children_studying',
  'remaining_months',
  'mtd_accumulated',
  'epf_current_month',
  'epf_accumulated_ytd',
  'zakat_current_month',
  'zakat_accumulated_ytd',
  'mtd_accumulated_ytd',
  'zakat_amount',
  'epf_monthly_contribution',
  'zakat_accumulated',
  'is_disabled',
  'spouse_is_disabled',
  'children_count',
  'resident_status',
  'special_category',
  'tax_category',
  'employee_category',
] as const;

/**
 * Filters employee data to only include valid database columns
 * @param data - Partial employee data to filter
 * @returns Filtered data with only valid columns
 */
export function filterValidEmployeeColumns(data: Partial<Employee>): Partial<Employee> {
  const validColumnsSet = new Set(VALID_EMPLOYEE_COLUMNS);
  const filtered: Partial<Employee> = {};

  for (const [key, value] of Object.entries(data)) {
    if (validColumnsSet.has(key as keyof Employee)) {
      (filtered as any)[key] = value;
    } else {
      console.warn(`Invalid employee column filtered out: ${key}`);
    }
  }

  return filtered;
}



