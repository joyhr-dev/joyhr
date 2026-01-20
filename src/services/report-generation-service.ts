import { supabase } from '@/integrations/supabase/client';
import { exportReport, prepareReportData } from '@/utils/reportExport';
import { format } from 'date-fns';

/**
 * Attendance Report Generation
 */
export const generateAttendanceReport = async (
  config: {
    reportType: string;
    companyId: string;
    dateFrom?: Date;
    dateTo?: Date;
    department?: string;
    employeeId?: string;
    exportFormat: 'pdf' | 'excel' | 'csv';
  }
) => {
  try {
    // First, fetch attendance records
    let query = supabase
      .from('attendance_records')
      .select('*')
      .eq('company_id', config.companyId);

    // Apply filters
    if (config.dateFrom) {
      query = query.gte('clock_in_time', config.dateFrom.toISOString());
    }
    if (config.dateTo) {
      query = query.lte('clock_in_time', config.dateTo.toISOString());
    }
    if (config.employeeId) {
      query = query.eq('user_id', config.employeeId);
    }

    const { data: attendanceData, error } = await query.order('clock_in_time', { ascending: false });

    if (error) throw error;

    // Fetch all profiles for the users in attendance data
    const userIds = [...new Set(attendanceData?.map(r => r.user_id) || [])];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, department, position')
      .in('id', userIds);

    // Create a map of user profiles
    const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

    // Combine attendance data with profiles
    const combinedData = attendanceData?.map(record => ({
      ...record,
      profiles: profileMap.get(record.user_id),
    })) || [];

    // Filter by department
    const filteredData = config.department && config.department !== 'all'
      ? combinedData.filter(record => record.profiles?.department === config.department)
      : combinedData;

    // Prepare columns based on report type
    const columns = [
      { key: 'employee_name', label: 'Employee Name' },
      { key: 'department', label: 'Department' },
      { key: 'clock_in_time', label: 'Clock In' },
      { key: 'clock_out_time', label: 'Clock Out' },
      { key: 'total_hours', label: 'Hours Worked' },
      { key: 'activity_type', label: 'Activity' },
      { key: 'status', label: 'Status' },
    ];

    // Format data for export
    const formattedData = (filteredData || []).map(record => ({
      employee_name: record.profiles 
        ? `${record.profiles.first_name} ${record.profiles.last_name}`
        : 'Unknown',
      department: record.profiles?.department || '-',
      clock_in_time: record.clock_in_time,
      clock_out_time: record.clock_out_time || 'In Progress',
      total_hours: record.clock_out_time
        ? calculateHours(record.clock_in_time, record.clock_out_time)
        : '-',
      activity_type: record.activity_type || '-',
      status: record.status || 'present',
    }));

    // Fetch company name
    const { data: company } = await supabase
      .from('companies')
      .select('name')
      .eq('id', config.companyId)
      .single();

    const reportData = prepareReportData(
      formattedData,
      columns,
      getAttendanceReportTitle(config.reportType),
      company?.name || 'Company',
      config.dateFrom && config.dateTo ? { from: config.dateFrom, to: config.dateTo } : undefined,
      {
        generatedBy: 'HR System',
        department: config.department !== 'all' ? config.department : undefined,
      }
    );

    exportReport(config.exportFormat, reportData);
    return { success: true, recordCount: formattedData.length };

  } catch (error) {
    console.error('Error generating attendance report:', error);
    throw error;
  }
};

/**
 * Leave Report Generation
 */
export const generateLeaveReport = async (
  config: {
    reportType: string;
    companyId: string;
    dateFrom?: Date;
    dateTo?: Date;
    department?: string;
    leaveType?: string;
    status?: string;
    exportFormat: 'pdf' | 'excel' | 'csv';
  }
) => {
  try {
    // Fetch leave requests
    let query = supabase
      .from('leave_requests')
      .select('*')
      .eq('company_id', config.companyId);

    // Apply filters
    if (config.dateFrom) {
      query = query.gte('start_date', config.dateFrom.toISOString().split('T')[0]);
    }
    if (config.dateTo) {
      query = query.lte('end_date', config.dateTo.toISOString().split('T')[0]);
    }
    if (config.leaveType && config.leaveType !== 'all') {
      query = query.eq('leave_type', config.leaveType);
    }
    if (config.status && config.status !== 'all') {
      query = query.eq('status', config.status);
    }

    const { data: leaveData, error } = await query.order('start_date', { ascending: false });

    if (error) throw error;

    // Fetch profiles for employees
    const employeeIds = [...new Set(leaveData?.map(r => r.employee_id) || [])];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, department')
      .in('id', employeeIds);

    // Create profile map
    const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

    // Combine data
    const data = leaveData?.map(record => ({
      ...record,
      profiles: profileMap.get(record.employee_id),
    })) || [];

    const columns = [
      { key: 'employee_name', label: 'Employee Name' },
      { key: 'department', label: 'Department' },
      { key: 'leave_type', label: 'Leave Type' },
      { key: 'start_date', label: 'Start Date' },
      { key: 'end_date', label: 'End Date' },
      { key: 'days', label: 'Days' },
      { key: 'status', label: 'Status' },
      { key: 'reason', label: 'Reason' },
    ];

    const formattedData = (data || []).map(record => ({
      employee_name: record.profiles 
        ? `${record.profiles.first_name} ${record.profiles.last_name}`
        : 'Unknown',
      department: record.profiles?.department || '-',
      leave_type: record.leave_type || '-',
      start_date: record.start_date,
      end_date: record.end_date,
      days: calculateLeaveDays(record.start_date, record.end_date),
      status: record.status || 'pending',
      reason: record.reason || '-',
    }));

    // Fetch company name
    const { data: company } = await supabase
      .from('companies')
      .select('name')
      .eq('id', config.companyId)
      .single();

    const reportData = prepareReportData(
      formattedData,
      columns,
      getLeaveReportTitle(config.reportType),
      company?.name || 'Company',
      config.dateFrom && config.dateTo ? { from: config.dateFrom, to: config.dateTo } : undefined,
      {
        generatedBy: 'HR System',
        department: config.department !== 'all' ? config.department : undefined,
        filters: [
          config.leaveType && config.leaveType !== 'all' ? `Leave Type: ${config.leaveType}` : '',
          config.status && config.status !== 'all' ? `Status: ${config.status}` : '',
        ].filter(Boolean),
      }
    );

    exportReport(config.exportFormat, reportData);
    return { success: true, recordCount: formattedData.length };

  } catch (error) {
    console.error('Error generating leave report:', error);
    throw error;
  }
};

/**
 * Payroll Report Generation
 */
export const generatePayrollReport = async (
  config: {
    reportType: string;
    companyId: string;
    month: string; // Format: 'YYYY-MM'
    department?: string;
    exportFormat: 'pdf' | 'excel' | 'csv';
  }
) => {
  try {
    // Fetch payroll data
    const { data: payrollData, error } = await supabase
      .from('payroll_entries')
      .select('*')
      .eq('company_id', config.companyId)
      .like('pay_period', `${config.month}%`);

    if (error) throw error;

    // Fetch employees
    const employeeIds = [...new Set(payrollData?.map(r => r.employee_id) || [])];
    const { data: employees } = await supabase
      .from('employees')
      .select('id, employee_id, full_name, department')
      .in('id', employeeIds);

    // Create employee map
    const employeeMap = new Map(employees?.map(e => [e.id, e]) || []);

    // Combine data
    const data = payrollData?.map(record => ({
      ...record,
      employees: employeeMap.get(record.employee_id),
    })) || [];

    const columns = [
      { key: 'employee_id', label: 'Employee ID' },
      { key: 'employee_name', label: 'Employee Name' },
      { key: 'department', label: 'Department' },
      { key: 'basic_salary', label: 'Basic Salary' },
      { key: 'allowances', label: 'Allowances' },
      { key: 'gross_salary', label: 'Gross Salary' },
      { key: 'epf_employee', label: 'EPF (Employee)' },
      { key: 'epf_employer', label: 'EPF (Employer)' },
      { key: 'socso', label: 'SOCSO' },
      { key: 'eis', label: 'EIS' },
      { key: 'pcb', label: 'PCB/Tax' },
      { key: 'net_salary', label: 'Net Salary' },
    ];

    const formattedData = (data || []).map(record => ({
      employee_id: record.employees?.employee_id || '-',
      employee_name: record.employees?.full_name || 'Unknown',
      department: record.employees?.department || '-',
      basic_salary: record.basic_salary || 0,
      allowances: record.total_allowances || 0,
      gross_salary: record.gross_salary || 0,
      epf_employee: record.epf_employee || 0,
      epf_employer: record.epf_employer || 0,
      socso: record.socso_total || 0,
      eis: record.eis_total || 0,
      pcb: record.pcb || 0,
      net_salary: record.net_salary || 0,
    }));

    // Fetch company name
    const { data: company } = await supabase
      .from('companies')
      .select('name')
      .eq('id', config.companyId)
      .single();

    const reportData = prepareReportData(
      formattedData,
      columns,
      `${getPayrollReportTitle(config.reportType)} - ${config.month}`,
      company?.name || 'Company',
      undefined,
      {
        generatedBy: 'HR System',
        department: config.department !== 'all' ? config.department : undefined,
      }
    );

    exportReport(config.exportFormat, reportData);
    return { success: true, recordCount: formattedData.length };

  } catch (error) {
    console.error('Error generating payroll report:', error);
    throw error;
  }
};

/**
 * Employee Report Generation
 */
export const generateEmployeeReport = async (
  config: {
    reportType: string;
    companyId: string;
    department?: string;
    status?: string;
    exportFormat: 'pdf' | 'excel' | 'csv';
  }
) => {
  try {
    let query = supabase
      .from('employees')
      .select('*')
      .eq('company_id', config.companyId);

    if (config.department && config.department !== 'all') {
      query = query.eq('department', config.department);
    }
    if (config.status && config.status !== 'all') {
      query = query.eq('status', config.status);
    }

    const { data, error } = await query.order('full_name');

    if (error) throw error;

    const columns = [
      { key: 'employee_id', label: 'Employee ID' },
      { key: 'full_name', label: 'Full Name' },
      { key: 'email', label: 'Email' },
      { key: 'department', label: 'Department' },
      { key: 'job_title', label: 'Position' },
      { key: 'employment_type', label: 'Employment Type' },
      { key: 'start_date', label: 'Join Date' },
      { key: 'status', label: 'Status' },
    ];

    // Fetch company name
    const { data: company } = await supabase
      .from('companies')
      .select('name')
      .eq('id', config.companyId)
      .single();

    const reportData = prepareReportData(
      data || [],
      columns,
      getEmployeeReportTitle(config.reportType),
      company?.name || 'Company',
      undefined,
      {
        generatedBy: 'HR System',
        department: config.department !== 'all' ? config.department : undefined,
        filters: [
          config.status && config.status !== 'all' ? `Status: ${config.status}` : '',
        ].filter(Boolean),
      }
    );

    exportReport(config.exportFormat, reportData);
    return { success: true, recordCount: data?.length || 0 };

  } catch (error) {
    console.error('Error generating employee report:', error);
    throw error;
  }
};

// Helper functions
const calculateHours = (clockIn: string, clockOut: string): number => {
  const diff = new Date(clockOut).getTime() - new Date(clockIn).getTime();
  return Math.round((diff / (1000 * 60 * 60)) * 10) / 10;
};

const calculateLeaveDays = (startDate: string, endDate: string): number => {
  const diff = new Date(endDate).getTime() - new Date(startDate).getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
};

const getAttendanceReportTitle = (type: string): string => {
  const titles: Record<string, string> = {
    'attendance-summary': 'Attendance Summary Report',
    'daily-attendance': 'Daily Attendance Report',
    'late-arrivals': 'Late Arrivals Report',
    'overtime-hours': 'Overtime Hours Report',
  };
  return titles[type] || 'Attendance Report';
};

const getLeaveReportTitle = (type: string): string => {
  const titles: Record<string, string> = {
    'leave-balance': 'Leave Balance Report',
    'leave-history': 'Leave History Report',
    'leave-trends': 'Leave Trends Analysis',
  };
  return titles[type] || 'Leave Report';
};

const getPayrollReportTitle = (type: string): string => {
  const titles: Record<string, string> = {
    'payroll-summary': 'Payroll Summary',
    'salary-register': 'Salary Register',
    'statutory-deductions': 'Statutory Deductions Report',
    'payslip-batch': 'Batch Payslips',
  };
  return titles[type] || 'Payroll Report';
};

const getEmployeeReportTitle = (type: string): string => {
  const titles: Record<string, string> = {
    'employee-roster': 'Employee Roster',
    'headcount-analysis': 'Headcount Analysis',
    'new-joiners': 'New Joiners Report',
  };
  return titles[type] || 'Employee Report';
};

