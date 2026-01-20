import React from 'react';
import { Employee, PayrollEntry } from '@/types/payroll';
import { Separator } from '@/components/ui/separator';
import { Building2, Calendar, User, DollarSign, Receipt, FileText } from 'lucide-react';

interface PayslipPrintPreviewProps {
  employee: Employee;
  payrollEntry: PayrollEntry;
  companyData?: {
    name: string;
    address: string;
    phone: string;
    email: string;
    logo?: string;
  };
  templateStyle: 'corporate-standard' | 'modern-professional' | 'classic-business' | 'minimal-elegant' | 'comprehensive-detail';
  colorScheme: 'blue' | 'green' | 'purple' | 'orange';
  settings: {
    companyLogo: boolean;
    companyHeader: string;
    footerText: string;
    includeBarcode: boolean;
    pageSize: 'A4' | 'A5';
    orientation: 'portrait' | 'landscape';
  };
  mtdCompanyCost?: number;
  ytdCompanyCost?: number;
}

export const PayslipPrintPreview = ({
  employee,
  payrollEntry,
  companyData,
  templateStyle,
  colorScheme,
  settings,
  mtdCompanyCost,
  ytdCompanyCost
}: PayslipPrintPreviewProps) => {
  const calculateCompanyCost = (payrollEntry: PayrollEntry) => {
    return payrollEntry.gross_pay + 
           payrollEntry.statutory_deductions.epf_employer + 
           payrollEntry.statutory_deductions.socso_employer + 
           payrollEntry.statutory_deductions.eis_employer;
  };

  const currentCompanyCost = calculateCompanyCost(payrollEntry);
  const computedMTD = typeof mtdCompanyCost === 'number' ? mtdCompanyCost : currentCompanyCost;
  const computedYTD = typeof ytdCompanyCost === 'number' ? ytdCompanyCost : undefined;

  const colorClasses = {
    blue: {
      primary: 'bg-blue-600',
      secondary: 'bg-blue-50',
      text: 'text-blue-900',
      border: 'border-blue-200'
    },
    green: {
      primary: 'bg-green-600',
      secondary: 'bg-green-50',
      text: 'text-green-900',
      border: 'border-green-200'
    },
    purple: {
      primary: 'bg-purple-600',
      secondary: 'bg-purple-50',
      text: 'text-purple-900',
      border: 'border-purple-200'
    },
    orange: {
      primary: 'bg-orange-600',
      secondary: 'bg-orange-50',
      text: 'text-orange-900',
      border: 'border-orange-200'
    }
  };

  const colors = colorClasses[colorScheme];

  // Corporate Standard Template (No graphics, clean formal layout)
  if (templateStyle === 'corporate-standard') {
    return (
      <div className="bg-white p-8 shadow-lg" style={{ maxWidth: settings.pageSize === 'A5' ? '148mm' : '210mm', minHeight: '297mm' }}>
        {/* Header */}
        <div className="border-b-2 border-gray-900 pb-4 mb-6">
          <div className="flex justify-between items-start">
            <div>
              {settings.companyLogo && companyData?.logo && (
                <img src={companyData.logo} alt="Company Logo" className="h-12 mb-3" />
              )}
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{companyData?.name || 'Company Name'}</h1>
              <p className="text-xs text-gray-600 leading-relaxed">{companyData?.address || 'Company Address'}</p>
              <p className="text-xs text-gray-600">Tel: {companyData?.phone || 'N/A'} | Email: {companyData?.email || 'N/A'}</p>
            </div>
            <div className="text-right">
              <h2 className="text-3xl font-bold text-gray-900 mb-1">PAYSLIP</h2>
              <p className="text-xs text-gray-600">Statement of Earnings</p>
            </div>
          </div>
        </div>

        {/* Employee & Period Info */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Employee Information</h3>
            <div className="space-y-1 text-sm">
              <p><span className="font-medium">Name:</span> {employee.full_name}</p>
              <p><span className="font-medium">ID:</span> {employee.employee_id}</p>
              <p><span className="font-medium">Department:</span> {employee.department}</p>
              <p><span className="font-medium">Position:</span> {employee.position}</p>
            </div>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Pay Period</h3>
            <div className="space-y-1 text-sm">
              <p><span className="font-medium">Period:</span> {payrollEntry.pay_period_start} to {payrollEntry.pay_period_end}</p>
              <p><span className="font-medium">Pay Date:</span> {payrollEntry.pay_date}</p>
            </div>
          </div>
        </div>

        {/* Earnings */}
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3 border-b border-gray-300 pb-1">Earnings</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Basic Salary</span>
              <span className="font-medium">RM {payrollEntry.basic_salary.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Overtime</span>
              <span>RM {(payrollEntry.overtime || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Bonus</span>
              <span>RM {(payrollEntry.bonus || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Commission</span>
              <span>RM {(payrollEntry.commission || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Allowances</span>
              <span>RM {(payrollEntry.allowances || 0).toFixed(2)}</span>
            </div>
            <Separator className="my-2" />
            <div className="flex justify-between font-bold text-base">
              <span>Total Earnings</span>
              <span>RM {payrollEntry.gross_pay.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Deductions */}
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3 border-b border-gray-300 pb-1">Deductions</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>EPF Employee</span>
              <span>RM {payrollEntry.statutory_deductions.epf_employee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>EPF Employer</span>
              <span>RM {payrollEntry.statutory_deductions.epf_employer.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>SOCSO Employee</span>
              <span>RM {payrollEntry.statutory_deductions.socso_employee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>SOCSO Employer</span>
              <span>RM {payrollEntry.statutory_deductions.socso_employer.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>EIS Employee</span>
              <span>RM {payrollEntry.statutory_deductions.eis_employee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>EIS Employer</span>
              <span>RM {payrollEntry.statutory_deductions.eis_employer.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>MTD (Tax)</span>
              <span>RM {payrollEntry.statutory_deductions.mtd.toFixed(2)}</span>
            </div>
            <Separator className="my-2" />
            <div className="flex justify-between font-bold text-base">
              <span>Total Deductions</span>
              <span>RM {payrollEntry.total_deductions.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Net Pay */}
        <div className="border-2 border-gray-900 p-4 mb-6">
          <div className="flex justify-between items-center">
            <span className="text-xl font-bold text-gray-900">NET PAY</span>
            <span className="text-3xl font-bold text-gray-900">RM {payrollEntry.net_pay.toFixed(2)}</span>
          </div>
        </div>

        {/* Company Cost */}
        <div className="mb-6 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-gray-300 p-3">
              <p className="text-xs text-gray-500 mb-1">MTD Company Cost</p>
              <p className="font-semibold text-gray-900">RM {computedMTD.toFixed(2)}</p>
            </div>
            {computedYTD && (
              <div className="border border-gray-300 p-3">
                <p className="text-xs text-gray-500 mb-1">YTD Company Cost</p>
                <p className="font-semibold text-gray-900">RM {computedYTD.toFixed(2)}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-300 pt-4 mt-6 text-xs text-gray-500 text-center">
          {settings.footerText && <p className="mb-2">{settings.footerText}</p>}
          <p>This is a computer-generated payslip. No signature required.</p>
          <p>Generated on: {new Date().toLocaleDateString()}</p>
        </div>
      </div>
    );
  }

  // Modern Professional Template (Clean with subtle accents)
  if (templateStyle === 'modern-professional') {
    return (
      <div className="bg-white p-8 shadow-lg" style={{ maxWidth: settings.pageSize === 'A5' ? '148mm' : '210mm', minHeight: '297mm' }}>
        {/* Header with colored accent */}
        <div className={`${colors.primary} text-white p-6 mb-6 rounded-lg`}>
          <div className="flex justify-between items-start">
            <div>
              {settings.companyLogo && companyData?.logo && (
                <img src={companyData.logo} alt="Company Logo" className="h-12 mb-3 bg-white p-2 rounded" />
              )}
              <h1 className="text-2xl font-bold mb-2">{companyData?.name || 'Company Name'}</h1>
              <p className="text-sm opacity-90">{companyData?.address || 'Company Address'}</p>
              <p className="text-sm opacity-90">Tel: {companyData?.phone || 'N/A'} | Email: {companyData?.email || 'N/A'}</p>
            </div>
            <div className="text-right">
              <h2 className="text-3xl font-bold mb-1">PAYSLIP</h2>
              <p className="text-sm opacity-90">Period: {payrollEntry.pay_period_start} to {payrollEntry.pay_period_end}</p>
            </div>
          </div>
        </div>

        {/* Employee Info Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className={`${colors.secondary} border ${colors.border} p-4 rounded-lg`}>
            <h3 className="text-xs font-semibold text-gray-600 uppercase mb-2">Employee</h3>
            <p className="font-semibold text-gray-900">{employee.full_name}</p>
            <p className="text-sm text-gray-600">{employee.employee_id}</p>
            <p className="text-sm text-gray-600">{employee.department} • {employee.position}</p>
          </div>
          <div className={`${colors.secondary} border ${colors.border} p-4 rounded-lg`}>
            <h3 className="text-xs font-semibold text-gray-600 uppercase mb-2">Payment Details</h3>
            <p className="text-sm text-gray-600">Pay Date: <span className="font-medium">{payrollEntry.pay_date}</span></p>
            <p className="text-sm text-gray-600">Period: {payrollEntry.pay_period_start} to {payrollEntry.pay_period_end}</p>
          </div>
        </div>

        {/* Earnings & Deductions Side by Side */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className={`text-sm font-semibold ${colors.text} mb-3 border-b-2 ${colors.border} pb-2`}>Earnings</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Basic Salary</span>
                <span className="font-medium">RM {payrollEntry.basic_salary.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Overtime</span>
                <span>RM {(payrollEntry.overtime || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Bonus</span>
                <span>RM {(payrollEntry.bonus || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Commission</span>
                <span>RM {(payrollEntry.commission || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Allowances</span>
                <span>RM {(payrollEntry.allowances || 0).toFixed(2)}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>RM {payrollEntry.gross_pay.toFixed(2)}</span>
              </div>
            </div>
          </div>
          <div>
            <h3 className={`text-sm font-semibold ${colors.text} mb-3 border-b-2 ${colors.border} pb-2`}>Deductions</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>EPF Employee</span>
                <span>RM {payrollEntry.statutory_deductions.epf_employee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>EPF Employer</span>
                <span>RM {payrollEntry.statutory_deductions.epf_employer.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>SOCSO</span>
                <span>RM {payrollEntry.statutory_deductions.socso_employee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>EIS</span>
                <span>RM {payrollEntry.statutory_deductions.eis_employee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>MTD (Tax)</span>
                <span>RM {payrollEntry.statutory_deductions.mtd.toFixed(2)}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>RM {payrollEntry.total_deductions.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Net Pay Highlight */}
        <div className={`${colors.secondary} border-2 ${colors.border} p-6 mb-6 rounded-lg`}>
          <div className="flex justify-between items-center">
            <span className={`text-2xl font-bold ${colors.text}`}>NET PAY</span>
            <span className={`text-4xl font-bold ${colors.text}`}>RM {payrollEntry.net_pay.toFixed(2)}</span>
          </div>
        </div>

        {/* Company Cost Summary */}
        <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
          <div className="border border-gray-300 p-4 rounded">
            <p className="text-xs text-gray-500 mb-1">MTD Company Cost</p>
            <p className="text-xl font-semibold text-gray-900">RM {computedMTD.toFixed(2)}</p>
          </div>
          {computedYTD && (
            <div className="border border-gray-300 p-4 rounded">
              <p className="text-xs text-gray-500 mb-1">YTD Company Cost</p>
              <p className="text-xl font-semibold text-gray-900">RM {computedYTD.toFixed(2)}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-300 pt-4 mt-6 text-xs text-gray-500 text-center">
          {settings.footerText && <p className="mb-2">{settings.footerText}</p>}
          <p>Computer-generated document. No signature required.</p>
        </div>
      </div>
    );
  }

  // Classic Business Template (Traditional format)
  if (templateStyle === 'classic-business') {
    return (
      <div className="bg-white p-8 shadow-lg" style={{ maxWidth: settings.pageSize === 'A5' ? '148mm' : '210mm', minHeight: '297mm' }}>
        {/* Classic Header */}
        <div className="text-center border-b-4 border-gray-800 pb-4 mb-6">
          {settings.companyLogo && companyData?.logo && (
            <img src={companyData.logo} alt="Company Logo" className="h-16 mx-auto mb-3" />
          )}
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{companyData?.name || 'Company Name'}</h1>
          <p className="text-sm text-gray-600">{companyData?.address || 'Company Address'}</p>
          <p className="text-sm text-gray-600">Tel: {companyData?.phone || 'N/A'} • Email: {companyData?.email || 'N/A'}</p>
          <h2 className="text-2xl font-bold text-gray-900 mt-4">PAYSLIP</h2>
        </div>

        {/* Employee Section */}
        <div className="mb-6">
          <table className="w-full text-sm">
            <tbody>
              <tr>
                <td className="py-2 font-semibold w-1/3">Employee Name:</td>
                <td className="py-2">{employee.full_name}</td>
                <td className="py-2 font-semibold w-1/3">Employee ID:</td>
                <td className="py-2">{employee.employee_id}</td>
              </tr>
              <tr>
                <td className="py-2 font-semibold">Department:</td>
                <td className="py-2">{employee.department}</td>
                <td className="py-2 font-semibold">Position:</td>
                <td className="py-2">{employee.position}</td>
              </tr>
              <tr>
                <td className="py-2 font-semibold">Pay Period:</td>
                <td className="py-2">{payrollEntry.pay_period_start} to {payrollEntry.pay_period_end}</td>
                <td className="py-2 font-semibold">Pay Date:</td>
                <td className="py-2">{payrollEntry.pay_date}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Earnings Table */}
        <div className="mb-6">
          <h3 className="text-sm font-bold bg-gray-100 p-2 mb-2">EARNINGS</h3>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="text-left p-2">Description</th>
                <th className="text-right p-2">Amount (RM)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="p-2">Basic Salary</td>
                <td className="p-2 text-right font-medium">RM {payrollEntry.basic_salary.toFixed(2)}</td>
              </tr>
              <tr className="border-b">
                <td className="p-2">Overtime</td>
                <td className="p-2 text-right">RM {(payrollEntry.overtime || 0).toFixed(2)}</td>
              </tr>
              <tr className="border-b">
                <td className="p-2">Bonus</td>
                <td className="p-2 text-right">RM {(payrollEntry.bonus || 0).toFixed(2)}</td>
              </tr>
              <tr className="border-b">
                <td className="p-2">Commission</td>
                <td className="p-2 text-right">RM {(payrollEntry.commission || 0).toFixed(2)}</td>
              </tr>
              <tr className="border-b">
                <td className="p-2">Allowances</td>
                <td className="p-2 text-right">RM {(payrollEntry.allowances || 0).toFixed(2)}</td>
              </tr>
              <tr className="bg-gray-100 font-bold">
                <td className="p-2">TOTAL EARNINGS</td>
                <td className="p-2 text-right">RM {payrollEntry.gross_pay.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Deductions Table */}
        <div className="mb-6">
          <h3 className="text-sm font-bold bg-gray-100 p-2 mb-2">DEDUCTIONS</h3>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="text-left p-2">Description</th>
                <th className="text-right p-2">Employee</th>
                <th className="text-right p-2">Employer</th>
                <th className="text-right p-2">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="p-2">EPF</td>
                <td className="p-2 text-right">RM {payrollEntry.statutory_deductions.epf_employee.toFixed(2)}</td>
                <td className="p-2 text-right">RM {payrollEntry.statutory_deductions.epf_employer.toFixed(2)}</td>
                <td className="p-2 text-right">RM {payrollEntry.statutory_deductions.epf.toFixed(2)}</td>
              </tr>
              <tr className="border-b">
                <td className="p-2">SOCSO</td>
                <td className="p-2 text-right">RM {payrollEntry.statutory_deductions.socso_employee.toFixed(2)}</td>
                <td className="p-2 text-right">RM {payrollEntry.statutory_deductions.socso_employer.toFixed(2)}</td>
                <td className="p-2 text-right">RM {payrollEntry.statutory_deductions.socso.toFixed(2)}</td>
              </tr>
              <tr className="border-b">
                <td className="p-2">EIS</td>
                <td className="p-2 text-right">RM {payrollEntry.statutory_deductions.eis_employee.toFixed(2)}</td>
                <td className="p-2 text-right">RM {payrollEntry.statutory_deductions.eis_employer.toFixed(2)}</td>
                <td className="p-2 text-right">RM {payrollEntry.statutory_deductions.eis.toFixed(2)}</td>
              </tr>
              <tr className="border-b">
                <td className="p-2">MTD (Tax)</td>
                <td className="p-2 text-right">RM {payrollEntry.statutory_deductions.mtd.toFixed(2)}</td>
                <td className="p-2 text-right">-</td>
                <td className="p-2 text-right">RM {payrollEntry.statutory_deductions.mtd.toFixed(2)}</td>
              </tr>
              <tr className="bg-gray-100 font-bold">
                <td className="p-2">TOTAL DEDUCTIONS</td>
                <td className="p-2 text-right" colSpan={3}>RM {payrollEntry.total_deductions.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Net Pay */}
        <div className="border-4 border-gray-800 p-6 mb-6 text-center">
          <p className="text-lg font-semibold text-gray-600 mb-2">NET PAY</p>
          <p className="text-5xl font-bold text-gray-900">RM {payrollEntry.net_pay.toFixed(2)}</p>
        </div>

        {/* Company Cost */}
        <div className="grid grid-cols-2 gap-4 mb-6 text-sm border-t pt-4">
          <div>
            <p className="text-gray-600 mb-1">MTD Company Cost</p>
            <p className="text-xl font-bold">RM {computedMTD.toFixed(2)}</p>
          </div>
          {computedYTD && (
            <div>
              <p className="text-gray-600 mb-1">YTD Company Cost</p>
              <p className="text-xl font-bold">RM {computedYTD.toFixed(2)}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t pt-4 mt-6 text-xs text-gray-500 text-center">
          {settings.footerText && <p className="mb-2">{settings.footerText}</p>}
          <p>This is a computer-generated payslip. No signature required.</p>
          <p>Generated on: {new Date().toLocaleDateString()}</p>
        </div>
      </div>
    );
  }

  // Minimal Elegant Template (Simple, clean design)
  if (templateStyle === 'minimal-elegant') {
    return (
      <div className="bg-white p-12 shadow-lg" style={{ maxWidth: settings.pageSize === 'A5' ? '148mm' : '210mm', minHeight: '297mm' }}>
        {/* Minimal Header */}
        <div className="mb-8">
          {settings.companyLogo && companyData?.logo && (
            <img src={companyData.logo} alt="Company Logo" className="h-14 mb-4" />
          )}
          <h1 className="text-xl font-light text-gray-800 mb-1">{companyData?.name || 'Company Name'}</h1>
          <p className="text-xs text-gray-500 mb-6">{companyData?.address || 'Company Address'}</p>
          <div className="border-t border-gray-300 pt-4">
            <h2 className="text-2xl font-light text-gray-900">PAYSLIP</h2>
            <p className="text-xs text-gray-500 mt-1">{payrollEntry.pay_period_start} to {payrollEntry.pay_period_end}</p>
          </div>
        </div>

        {/* Employee Info */}
        <div className="mb-8 text-sm">
          <p className="font-medium text-gray-900 mb-1">{employee.full_name}</p>
          <p className="text-gray-600">{employee.employee_id} • {employee.department} • {employee.position}</p>
          <p className="text-gray-500 text-xs mt-1">Pay Date: {payrollEntry.pay_date}</p>
        </div>

        {/* Earnings & Deductions */}
        <div className="mb-8 space-y-6">
          <div>
            <h3 className="text-xs font-medium text-gray-500 uppercase mb-4 tracking-wide">Earnings</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-700">Basic Salary</span>
                <span className="font-medium">RM {payrollEntry.basic_salary.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Overtime</span>
                <span>RM {(payrollEntry.overtime || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Bonus</span>
                <span>RM {(payrollEntry.bonus || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Commission</span>
                <span>RM {(payrollEntry.commission || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Allowances</span>
                <span>RM {(payrollEntry.allowances || 0).toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-200 pt-3 mt-3 flex justify-between">
                <span className="font-medium text-gray-900">Total Earnings</span>
                <span className="font-semibold">RM {payrollEntry.gross_pay.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-medium text-gray-500 uppercase mb-4 tracking-wide">Deductions</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-700">EPF</span>
                <span>RM {payrollEntry.statutory_deductions.epf_employee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">SOCSO</span>
                <span>RM {payrollEntry.statutory_deductions.socso_employee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">EIS</span>
                <span>RM {payrollEntry.statutory_deductions.eis_employee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">MTD (Tax)</span>
                <span>RM {payrollEntry.statutory_deductions.mtd.toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-200 pt-3 mt-3 flex justify-between">
                <span className="font-medium text-gray-900">Total Deductions</span>
                <span className="font-semibold">RM {payrollEntry.total_deductions.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Net Pay */}
        <div className="border-t-2 border-gray-300 pt-6 mb-8">
          <div className="flex justify-between items-baseline">
            <span className="text-lg font-light text-gray-700">Net Pay</span>
            <span className="text-3xl font-light text-gray-900">RM {payrollEntry.net_pay.toFixed(2)}</span>
          </div>
        </div>

        {/* Company Cost */}
        <div className="grid grid-cols-2 gap-6 mb-8 text-xs border-t border-gray-200 pt-6">
          <div>
            <p className="text-gray-500 mb-1">MTD Company Cost</p>
            <p className="text-lg font-light text-gray-900">RM {computedMTD.toFixed(2)}</p>
          </div>
          {computedYTD && (
            <div>
              <p className="text-gray-500 mb-1">YTD Company Cost</p>
              <p className="text-lg font-light text-gray-900">RM {computedYTD.toFixed(2)}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 pt-6 text-xs text-gray-400 text-center">
          {settings.footerText && <p className="mb-2">{settings.footerText}</p>}
          <p>Computer-generated document</p>
        </div>
      </div>
    );
  }

  // Comprehensive Detail Template (All information clearly laid out)
  if (templateStyle === 'comprehensive-detail') {
    return (
      <div className="bg-white p-8 shadow-lg" style={{ maxWidth: settings.pageSize === 'A5' ? '148mm' : '210mm', minHeight: '297mm' }}>
        {/* Header with info boxes */}
        <div className="border-b-2 border-gray-400 pb-4 mb-6">
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              {settings.companyLogo && companyData?.logo && (
                <img src={companyData.logo} alt="Company Logo" className="h-16 mb-2" />
              )}
              <h1 className="text-xl font-bold text-gray-900">{companyData?.name || 'Company Name'}</h1>
              <p className="text-xs text-gray-600 mt-1">{companyData?.address || 'Company Address'}</p>
              <p className="text-xs text-gray-600">Tel: {companyData?.phone || 'N/A'}</p>
              <p className="text-xs text-gray-600">Email: {companyData?.email || 'N/A'}</p>
            </div>
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">PAYSLIP</h2>
              <div className="bg-gray-100 p-2 rounded text-xs">
                <p className="font-semibold">Pay Period</p>
                <p>{payrollEntry.pay_period_start} to {payrollEntry.pay_period_end}</p>
                <p className="font-semibold mt-1">Pay Date</p>
                <p>{payrollEntry.pay_date}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="bg-gray-100 p-3 rounded text-xs">
                <p className="font-semibold mb-2">Employee Information</p>
                <p className="text-left"><span className="font-medium">Name:</span> {employee.full_name}</p>
                <p className="text-left"><span className="font-medium">ID:</span> {employee.employee_id}</p>
                <p className="text-left"><span className="font-medium">Dept:</span> {employee.department}</p>
                <p className="text-left"><span className="font-medium">Position:</span> {employee.position}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Earnings */}
        <div className="mb-4">
          <h3 className="text-sm font-bold bg-gray-800 text-white p-2 mb-2">EARNINGS BREAKDOWN</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="border border-gray-300 p-2">
              <span className="text-gray-600">Basic Salary:</span>
              <span className="float-right font-medium">RM {payrollEntry.basic_salary.toFixed(2)}</span>
            </div>
            <div className="border border-gray-300 p-2">
              <span className="text-gray-600">Overtime:</span>
              <span className="float-right">RM {(payrollEntry.overtime || 0).toFixed(2)}</span>
            </div>
            <div className="border border-gray-300 p-2">
              <span className="text-gray-600">Bonus:</span>
              <span className="float-right">RM {(payrollEntry.bonus || 0).toFixed(2)}</span>
            </div>
            <div className="border border-gray-300 p-2">
              <span className="text-gray-600">Commission:</span>
              <span className="float-right">RM {(payrollEntry.commission || 0).toFixed(2)}</span>
            </div>
            <div className="border border-gray-300 p-2 col-span-2 bg-gray-50">
              <span className="font-semibold">TOTAL EARNINGS:</span>
              <span className="float-right font-bold">RM {payrollEntry.gross_pay.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Detailed Deductions */}
        <div className="mb-4">
          <h3 className="text-sm font-bold bg-gray-800 text-white p-2 mb-2">DEDUCTIONS BREAKDOWN</h3>
          <div className="grid grid-cols-4 gap-2 text-xs border border-gray-300">
            <div className="p-2 bg-gray-50 font-semibold border-r">Description</div>
            <div className="p-2 bg-gray-50 font-semibold border-r text-right">Employee</div>
            <div className="p-2 bg-gray-50 font-semibold border-r text-right">Employer</div>
            <div className="p-2 bg-gray-50 font-semibold text-right">Total</div>
            
            <div className="p-2 border-r border-t">EPF</div>
            <div className="p-2 border-r border-t text-right">RM {payrollEntry.statutory_deductions.epf_employee.toFixed(2)}</div>
            <div className="p-2 border-r border-t text-right">RM {payrollEntry.statutory_deductions.epf_employer.toFixed(2)}</div>
            <div className="p-2 border-t text-right">RM {payrollEntry.statutory_deductions.epf.toFixed(2)}</div>
            
            <div className="p-2 border-r border-t">SOCSO</div>
            <div className="p-2 border-r border-t text-right">RM {payrollEntry.statutory_deductions.socso_employee.toFixed(2)}</div>
            <div className="p-2 border-r border-t text-right">RM {payrollEntry.statutory_deductions.socso_employer.toFixed(2)}</div>
            <div className="p-2 border-t text-right">RM {payrollEntry.statutory_deductions.socso.toFixed(2)}</div>
            
            <div className="p-2 border-r border-t">EIS</div>
            <div className="p-2 border-r border-t text-right">RM {payrollEntry.statutory_deductions.eis_employee.toFixed(2)}</div>
            <div className="p-2 border-r border-t text-right">RM {payrollEntry.statutory_deductions.eis_employer.toFixed(2)}</div>
            <div className="p-2 border-t text-right">RM {payrollEntry.statutory_deductions.eis.toFixed(2)}</div>
            
            <div className="p-2 border-r border-t">MTD (Tax)</div>
            <div className="p-2 border-r border-t text-right">RM {payrollEntry.statutory_deductions.mtd.toFixed(2)}</div>
            <div className="p-2 border-r border-t text-right">-</div>
            <div className="p-2 border-t text-right">RM {payrollEntry.statutory_deductions.mtd.toFixed(2)}</div>
            
            <div className="p-2 border-t bg-gray-100 font-bold col-span-3">TOTAL DEDUCTIONS</div>
            <div className="p-2 border-t bg-gray-100 font-bold text-right">RM {payrollEntry.total_deductions.toFixed(2)}</div>
          </div>
        </div>

        {/* Summary Boxes */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="border-2 border-gray-400 p-4 text-center">
            <p className="text-xs text-gray-600 mb-1">Gross Pay</p>
            <p className="text-2xl font-bold text-gray-900">RM {payrollEntry.gross_pay.toFixed(2)}</p>
          </div>
          <div className="border-2 border-gray-400 p-4 text-center">
            <p className="text-xs text-gray-600 mb-1">Total Deductions</p>
            <p className="text-2xl font-bold text-gray-900">RM {payrollEntry.total_deductions.toFixed(2)}</p>
          </div>
          <div className="border-4 border-gray-800 p-4 text-center bg-gray-50">
            <p className="text-sm font-semibold text-gray-700 mb-1">NET PAY</p>
            <p className="text-3xl font-bold text-gray-900">RM {payrollEntry.net_pay.toFixed(2)}</p>
          </div>
        </div>

        {/* Company Cost Summary */}
        <div className="grid grid-cols-2 gap-4 mb-4 text-sm border-t pt-4">
          <div className="border border-gray-300 p-3 bg-gray-50">
            <p className="text-xs text-gray-600 mb-1">Month-to-Date Company Cost</p>
            <p className="text-xl font-bold text-gray-900">RM {computedMTD.toFixed(2)}</p>
            <p className="text-xs text-gray-500 mt-1">Gross + Employer Contributions</p>
          </div>
          {computedYTD && (
            <div className="border border-gray-300 p-3 bg-gray-50">
              <p className="text-xs text-gray-600 mb-1">Year-to-Date Company Cost</p>
              <p className="text-xl font-bold text-gray-900">RM {computedYTD.toFixed(2)}</p>
              <p className="text-xs text-gray-500 mt-1">Cumulative total this year</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t-2 border-gray-400 pt-4 mt-6 text-xs text-gray-600">
          {settings.footerText && <p className="mb-2 text-center">{settings.footerText}</p>}
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="font-semibold mb-1">Company Contact</p>
              <p>{companyData?.phone || 'N/A'}</p>
              <p>{companyData?.email || 'N/A'}</p>
            </div>
            <div>
              <p className="font-semibold mb-1">Document Information</p>
              <p>Generated: {new Date().toLocaleDateString()}</p>
              <p>Computer-generated. No signature required.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default fallback
  return null;
};



