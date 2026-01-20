
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useUnifiedAuth";
import { DEV_MODE } from "@/config/dev.config";
import { Calendar, Plus, ArrowRight, DollarSign, Clock, TrendingUp, Gift, FileText, Minus } from "lucide-react";

export interface PayrollRunOptions {
  includeIncentives: boolean;
  includeOvertime: boolean;
  includeAdditionalSalary: boolean;
  includeBonus: boolean;
  includeClaims: boolean;
  includeAllowances: boolean;
  includeLeave: boolean; // Combined paid & unpaid leave
  includeDeductions: boolean;
}

interface PayrollRunCreationProps {
  companyId: string;
  onRunCreated: (runId: string, selectedMonth: number, selectedYear: number, options: PayrollRunOptions) => void;
}

export const PayrollRunCreation = ({ companyId, onRunCreated }: PayrollRunCreationProps) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    runName: '',
    selectedPayrollMonth: new Date().getMonth() + 1, // Current month (1-12)
    selectedPayrollYear: new Date().getFullYear(), // Current year
    notes: ''
  });
  
  // All payment options are now always included by default
  const payrollOptions: PayrollRunOptions = {
    includeIncentives: true,
    includeOvertime: true,
    includeAdditionalSalary: true,
    includeBonus: true,
    includeClaims: true,
    includeAllowances: true,
    includeLeave: true, // Combined paid & unpaid
    includeDeductions: true
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generateDefaultRunName = () => {
    const now = new Date();
    const monthYear = now.toLocaleDateString('en-MY', { month: 'long', year: 'numeric' });
    return `Payroll - ${monthYear}`;
  };

  const handleCreateRun = async () => {
    if (!formData.runName) {
      toast({
        title: "Missing Information",
        description: "Please fill in the run name.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      // Check if user is authenticated
      if (!user) {
        throw new Error('User authentication required');
      }

      console.log('Current user ID:', user.id);
      console.log('Target company ID:', companyId);
      console.log('Dev mode active:', DEV_MODE);

      // In dev mode, skip permission checks
      const isDev = DEV_MODE || user.id.startsWith('00000000-0000-0000-0000');
      
      if (!isDev) {
        // Check user's company access and role with a simpler query
        const { data: companyAccess, error: accessError } = await supabase
          .from('company_users')
          .select(`
            company_id,
            role,
            is_active,
            companies!inner(id, name)
          `)
          .eq('user_id', user.id)
          .eq('company_id', companyId)
          .eq('is_active', true)
          .single();

        if (accessError) {
          console.error('Error checking company access:', accessError);
          
          // If no direct company access found, check if user is a system admin
          const { data: userRole, error: roleError } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', user.id)
            .single();

          if (roleError || !userRole || !['system_admin', 'company_admin', 'hr_admin'].includes(userRole.role)) {
            throw new Error('You do not have permission to create payroll runs for this company');
          }
          
          console.log('User has system admin role:', userRole.role);
        } else {
          console.log('User company access:', companyAccess);
          
          // Check if user has admin role for this company
          if (!['system_admin', 'company_admin', 'hr_admin'].includes(companyAccess.role)) {
            throw new Error('You need administrator privileges to create payroll runs');
          }
        }
      } else {
        console.log('🔧 Dev mode: Skipping permission checks');
      }

      // Calculate pay period start and end based on selected month/year
      const payPeriodStart = new Date(formData.selectedPayrollYear, formData.selectedPayrollMonth - 1, 1).toISOString().split('T')[0];
      const payPeriodEnd = new Date(formData.selectedPayrollYear, formData.selectedPayrollMonth, 0).toISOString().split('T')[0];

      console.log('Creating payroll run with data:', {
        company_id: companyId,
        run_name: formData.runName,
        selected_month: formData.selectedPayrollMonth,
        selected_year: formData.selectedPayrollYear,
        pay_period_start: payPeriodStart,
        pay_period_end: payPeriodEnd,
        notes: formData.notes,
        created_by: user.id
      });

      // Try to insert with the actual table schema
      // The table has: run_date, period_start, period_end (from 20250101130000 migration)
      const insertData: any = {
        company_id: companyId,
        run_date: new Date().toISOString().split('T')[0], // Today's date
        period_start: payPeriodStart,
        period_end: payPeriodEnd,
        status: 'draft'
      };

      // Only add created_by if not in dev mode (to avoid foreign key issues)
      if (!isDev) {
        insertData.created_by = user.id;
      }

      console.log('Insert data:', insertData);
      console.log('Using dev mode:', isDev);

      const { data, error } = await supabase
        .from('payroll_runs')
        .insert(insertData)
        .select()
        .single();

      if (error) {
        console.error('Supabase error details:', error);
        throw error;
      }

      toast({
        title: "Payroll Run Created",
        description: `${formData.runName} has been created successfully.`
      });

      onRunCreated(data.id, formData.selectedPayrollMonth, formData.selectedPayrollYear, payrollOptions);
    } catch (error) {
      console.error('Error creating payroll run:', error);
      let errorMessage = "Failed to create payroll run. Please try again.";
      
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!formData.runName) {
      setFormData(prev => ({ ...prev, runName: generateDefaultRunName() }));
    }
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          <span>Create New Payroll Run</span>
        </CardTitle>
        <CardDescription>
          Set up a new payroll processing session for your company
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="runName">Run Name *</Label>
            <Input
              id="runName"
              value={formData.runName}
              onChange={(e) => handleInputChange('runName', e.target.value)}
              placeholder="e.g., Payroll - December 2024"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="payroll-month">Payroll Month *</Label>
            <select
              id="payroll-month"
              value={formData.selectedPayrollMonth}
              onChange={(e) => handleInputChange('selectedPayrollMonth', e.target.value)}
              className="w-full px-3 py-2 border border-input rounded-md text-sm"
            >
              <option value={1}>January</option>
              <option value={2}>February</option>
              <option value={3}>March</option>
              <option value={4}>April</option>
              <option value={5}>May</option>
              <option value={6}>June</option>
              <option value={7}>July</option>
              <option value={8}>August</option>
              <option value={9}>September</option>
              <option value={10}>October</option>
              <option value={11}>November</option>
              <option value={12}>December</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="payroll-year">Payroll Year *</Label>
            <select
              id="payroll-year"
              value={formData.selectedPayrollYear}
              onChange={(e) => handleInputChange('selectedPayrollYear', e.target.value)}
              className="w-full px-3 py-2 border border-input rounded-md text-sm"
            >
              <option value={2024}>2024</option>
              <option value={2025}>2025</option>
              <option value={2026}>2026</option>
              <option value={2027}>2027</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Months Remaining</Label>
            <div className="px-3 py-2 border border-input rounded-md text-sm bg-muted">
              {(() => {
                // Calculate months remaining based on selected month
                if (formData.selectedPayrollYear === 2025) {
                  if (formData.selectedPayrollMonth === 8) return '4 months (Sep, Oct, Nov, Dec)';
                  if (formData.selectedPayrollMonth === 9) return '3 months (Oct, Nov, Dec)';
                  if (formData.selectedPayrollMonth === 10) return '2 months (Nov, Dec)';
                  if (formData.selectedPayrollMonth === 11) return '1 month (Dec)';
                  if (formData.selectedPayrollMonth === 12) return '0 months (No months left)';
                }
                // For other years, calculate dynamically
                const monthsRemaining = Math.max(0, 12 - formData.selectedPayrollMonth);
                return `${monthsRemaining} month${monthsRemaining !== 1 ? 's' : ''} remaining`;
              })()}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => handleInputChange('notes', e.target.value)}
            placeholder="Optional notes about this payroll run..."
            rows={3}
          />
        </div>

        {/* Info about included components */}
        <div className="p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
          <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
            All Payroll Components Included
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs text-blue-700 dark:text-blue-300">
            <div className="flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>Incentives</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>Overtime</span>
            </div>
            <div className="flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              <span>Additional Salary</span>
            </div>
            <div className="flex items-center gap-1">
              <Gift className="w-3 h-3" />
              <span>Bonus</span>
            </div>
            <div className="flex items-center gap-1">
              <FileText className="w-3 h-3" />
              <span>Claims</span>
            </div>
            <div className="flex items-center gap-1">
              <Plus className="w-3 h-3" />
              <span>Allowances</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>Leave Adjustment</span>
            </div>
            <div className="flex items-center gap-1">
              <Minus className="w-3 h-3" />
              <span>Deductions</span>
            </div>
          </div>
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-3 italic">
            All components are available in the payroll input table. Leave fields empty if not applicable.
          </p>
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={handleCreateRun} disabled={isLoading} className="w-full md:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            {isLoading ? 'Creating...' : 'Create Payroll Run & Continue'}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
