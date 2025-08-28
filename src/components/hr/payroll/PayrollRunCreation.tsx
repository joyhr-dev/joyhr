
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, Plus, ArrowRight } from "lucide-react";

interface PayrollRunCreationProps {
  companyId: string;
  onRunCreated: (runId: string, selectedMonth: number, selectedYear: number) => void;
}

export const PayrollRunCreation = ({ companyId, onRunCreated }: PayrollRunCreationProps) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    runName: '',
    selectedPayrollMonth: new Date().getMonth() + 1, // Current month (1-12)
    selectedPayrollYear: new Date().getFullYear(), // Current year
    notes: ''
  });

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
      // Get the current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error('User authentication required');
      }

      console.log('Current user ID:', user.id);
      console.log('Target company ID:', companyId);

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

        if (roleError || !userRole || !['company_admin', 'hr_admin'].includes(userRole.role)) {
          throw new Error('You do not have permission to create payroll runs for this company');
        }
        
        console.log('User has system admin role:', userRole.role);
      } else {
        console.log('User company access:', companyAccess);
        
        // Check if user has admin role for this company
        if (!['company_admin', 'hr_admin'].includes(companyAccess.role)) {
          throw new Error('You need administrator privileges to create payroll runs');
        }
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

      const { data, error } = await supabase
        .from('payroll_runs')
        .insert({
          company_id: companyId,
          run_name: formData.runName,
          pay_period_start: payPeriodStart,
          pay_period_end: payPeriodEnd,
          notes: formData.notes,
          created_by: user.id
        })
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

      onRunCreated(data.id, formData.selectedPayrollMonth, formData.selectedPayrollYear);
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

        <div className="flex justify-end pt-4">
          <Button onClick={handleCreateRun} disabled={isLoading}>
            <Plus className="w-4 h-4 mr-2" />
            {isLoading ? 'Creating...' : 'Create Payroll Run'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
