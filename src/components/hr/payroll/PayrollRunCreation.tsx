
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
  onRunCreated: (runId: string) => void;
}

export const PayrollRunCreation = ({ companyId, onRunCreated }: PayrollRunCreationProps) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    runName: '',
    payPeriodStart: '',
    payPeriodEnd: '',
    notes: ''
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generateDefaultRunName = () => {
    const now = new Date();
    const monthYear = now.toLocaleDateString('en-MY', { month: 'long', year: 'numeric' });
    return `Payroll - ${monthYear}`;
  };

  const handleCreateRun = async () => {
    if (!formData.runName || !formData.payPeriodStart || !formData.payPeriodEnd) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      // First, verify the user has access to this company
      const { data: userCompanies, error: accessError } = await supabase
        .rpc('get_user_companies', { check_user_id: (await supabase.auth.getUser()).data.user?.id });

      if (accessError) {
        console.error('Error checking user company access:', accessError);
        throw new Error('Unable to verify company access');
      }

      // Check if the user has access to the specified company
      const hasAccess = userCompanies?.some((uc: any) => uc.company_id === companyId);
      if (!hasAccess) {
        throw new Error('You do not have access to create payroll runs for this company');
      }

      // Get the current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error('User authentication required');
      }

      console.log('Creating payroll run with data:', {
        company_id: companyId,
        run_name: formData.runName,
        pay_period_start: formData.payPeriodStart,
        pay_period_end: formData.payPeriodEnd,
        notes: formData.notes,
        created_by: user.id
      });

      const { data, error } = await supabase
        .from('payroll_runs')
        .insert({
          company_id: companyId,
          run_name: formData.runName,
          pay_period_start: formData.payPeriodStart,
          pay_period_end: formData.payPeriodEnd,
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

      onRunCreated(data.id);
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
            <Label htmlFor="payPeriodStart">Pay Period Start *</Label>
            <Input
              id="payPeriodStart"
              type="date"
              value={formData.payPeriodStart}
              onChange={(e) => handleInputChange('payPeriodStart', e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="payPeriodEnd">Pay Period End *</Label>
            <Input
              id="payPeriodEnd"
              type="date"
              value={formData.payPeriodEnd}
              onChange={(e) => handleInputChange('payPeriodEnd', e.target.value)}
            />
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
