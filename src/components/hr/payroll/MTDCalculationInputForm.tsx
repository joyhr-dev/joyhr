import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Calculator, Database, User, DollarSign, Calendar, Users, Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface MTDCalculationInputFormProps {
  employeeId: string;
  employeeName: string;
  onCalculate: (calculationData: any) => void;
  onCancel?: () => void;
  initialData?: any;
}

interface MTDInputData {
  // Basic salary and allowances
  basic_salary: number;
  monthly_allowance: number;
  employee_category: 'normal' | 'non_resident' | 'rep' | 'knowledge_worker' | 'c_suite';
  
  // Time-based calculations
  months_remaining: number;
  
  // Year-to-date income tracking
  ytd_income: number;
  
  // EPF contributions
  ytd_epf: number;
  epf_monthly: number;
  voluntary_epf: number;
  
  // MTD tracking
  ytd_mtd: number;
  
  // Zakat tracking
  ytd_zakat: number;
  current_month_zakat: number;
  
  // Levy tracking (HRDC and other levies)
  ytd_levy: number;
  current_month_levy: number;
  
  // Family status for tax reliefs
  is_married: boolean;
  spouse_is_working: boolean;
  
  // Children details for tax reliefs
  children_u18: number;
  children_studying_8k: number;
  disabled_children: number;
  disabled_children_studying: number;
  
  // Additional reliefs
  ytd_additional_reliefs: number;
  current_additional_reliefs: number;
  
  // Additional income and benefits
  current_additional_income: number;
  current_bik: number;
  
  // SOCSO tracking
  ytd_socso: number;
  current_month_socso: number;
}

export const MTDCalculationInputForm: React.FC<MTDCalculationInputFormProps> = ({
  employeeId,
  employeeName,
  onCalculate,
  onCancel,
  initialData
}) => {
  const [formData, setFormData] = useState<MTDInputData>({
    basic_salary: 0,
    monthly_allowance: 0,
    employee_category: 'normal',
    months_remaining: 8,
    ytd_income: 0,
    ytd_epf: 0,
    epf_monthly: 0,
    voluntary_epf: 0,
    ytd_mtd: 0,
    ytd_zakat: 0,
    current_month_zakat: 0,
    ytd_levy: 0,
    current_month_levy: 0,
    is_married: false,
    spouse_is_working: false,
    children_u18: 0,
    children_studying_8k: 0,
    disabled_children: 0,
    disabled_children_studying: 0,
    ytd_additional_reliefs: 0,
    current_additional_reliefs: 0,
    current_additional_income: 0,
    current_bik: 0,
    ytd_socso: 0,
    current_month_socso: 0,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingYTD, setIsLoadingYTD] = useState(false);
  const { toast } = useToast();

  // Load initial data from database
  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({
        ...prev,
        ...initialData
      }));
    } else {
      loadEmployeeData();
    }
  }, [employeeId, initialData]);

  const loadEmployeeData = async () => {
    setIsLoadingYTD(true);
    try {
      // Load employee data
      const { data: employeeData, error: employeeError } = await supabase
        .from('employees')
        .select(`
          basic_salary,
          monthly_allowance,
          allowances,
          employee_category,
          is_married,
          spouse_is_working,
          number_of_children,
          children_studying_8k,
          disabled_children,
          disabled_children_studying,
          ytd_salary,
          epf_accumulated_ytd,
          epf_monthly_contribution,
          voluntary_epf,
          ytd_mtd,
          zakat_accumulated_ytd,
          zakat_current_month,
          ytd_levy,
          current_month_levy,
          ytd_additional_reliefs,
          current_additional_reliefs,
          current_additional_income,
          current_bik,
          ytd_socso,
          current_month_socso,
          remaining_months
        `)
        .eq('id', employeeId)
        .single();

      if (employeeError) throw employeeError;

      // Load YTD tracking data
      const currentYear = new Date().getFullYear();
      const { data: ytdData, error: ytdError } = await supabase
        .from('employee_ytd_tracking')
        .select('*')
        .eq('employee_id', employeeId)
        .eq('year', currentYear)
        .maybeSingle();

      if (ytdError && ytdError.code !== 'PGRST116') throw ytdError; // PGRST116 = no rows returned

      // Map employee category to Python format
      const mapEmployeeCategoryForPython = (category?: string): 'normal' | 'non_resident' | 'rep' | 'knowledge_worker' | 'c_suite' => {
        if (!category) return 'normal';
        const categoryLower = category.toLowerCase();
        if (categoryLower === 'resident') return 'normal';
        if (categoryLower === 'non_resident') return 'non_resident';
        if (categoryLower === 'rep') return 'rep';
        if (categoryLower === 'knowledge_worker') return 'knowledge_worker';
        if (categoryLower === 'c_suite') return 'c_suite';
        return 'normal';
      };

      setFormData(prev => ({
        ...prev,
        basic_salary: employeeData.basic_salary || 0,
        monthly_allowance: employeeData.monthly_allowance || employeeData.allowances || 0,
        employee_category: mapEmployeeCategoryForPython(employeeData.employee_category),
        months_remaining: employeeData.remaining_months || Math.max(0, 12 - (new Date().getMonth() + 1)),
        ytd_income: ytdData?.ytd_income || employeeData.ytd_salary || 0,
        ytd_epf: ytdData?.ytd_epf_employee || employeeData.epf_accumulated_ytd || 0,
        epf_monthly: employeeData.epf_monthly_contribution || 0,
        voluntary_epf: employeeData.voluntary_epf || 0,
        ytd_mtd: ytdData?.ytd_mtd || employeeData.ytd_mtd || 0,
        ytd_zakat: ytdData?.ytd_zakat || employeeData.zakat_accumulated_ytd || 0,
        current_month_zakat: employeeData.zakat_current_month || 0,
        ytd_levy: employeeData.ytd_levy || 0,
        current_month_levy: employeeData.current_month_levy || 0,
        is_married: employeeData.is_married || false,
        spouse_is_working: employeeData.spouse_is_working || false,
        children_u18: employeeData.children_u18 || employeeData.number_of_children || 0,
        children_studying_8k: employeeData.children_studying_8k || 0,
        disabled_children: employeeData.disabled_children || 0,
        disabled_children_studying: employeeData.disabled_children_studying || 0,
        ytd_additional_reliefs: employeeData.ytd_additional_reliefs || 0,
        current_additional_reliefs: employeeData.current_additional_reliefs || 0,
        current_additional_income: employeeData.current_additional_income || 0,
        current_bik: employeeData.current_bik || 0,
        ytd_socso: employeeData.ytd_socso || 0,
        current_month_socso: employeeData.current_month_socso || 0,
      }));

      toast({
        title: "Data Loaded",
        description: "Employee and YTD data loaded successfully from database.",
      });

    } catch (error) {
      console.error('Error loading employee data:', error);
      toast({
        title: "Error Loading Data",
        description: "Failed to load employee data from database.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingYTD(false);
    }
  };

  const handleInputChange = (field: keyof MTDInputData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCalculate = () => {
    setIsLoading(true);
    try {
      onCalculate(formData);
      toast({
        title: "Calculation Started",
        description: "MTD calculation initiated with provided data.",
      });
    } catch (error) {
      console.error('Error starting calculation:', error);
      toast({
        title: "Calculation Error",
        description: "Failed to start MTD calculation.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetToDatabase = () => {
    loadEmployeeData();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">MTD Calculation Input</h2>
          <p className="text-muted-foreground">Configure parameters for {employeeName}</p>
        </div>
        <Badge variant="outline" className="flex items-center gap-1">
          <Calculator className="h-4 w-4" />
          Python MTD Calculator
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="basic_salary">Basic Salary (RM)</Label>
                <Input
                  id="basic_salary"
                  type="number"
                  value={formData.basic_salary}
                  onChange={(e) => handleInputChange('basic_salary', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="monthly_allowance">Monthly Allowance (RM)</Label>
                <Input
                  id="monthly_allowance"
                  type="number"
                  value={formData.monthly_allowance}
                  onChange={(e) => handleInputChange('monthly_allowance', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="employee_category">Employee Category</Label>
              <Select
                value={formData.employee_category}
                onValueChange={(value) => handleInputChange('employee_category', value as any)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal (Resident)</SelectItem>
                  <SelectItem value="non_resident">Non-Resident</SelectItem>
                  <SelectItem value="rep">Returning Expert Program (REP)</SelectItem>
                  <SelectItem value="knowledge_worker">Knowledge Worker</SelectItem>
                  <SelectItem value="c_suite">C-Suite</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="months_remaining">Months Remaining in Year</Label>
              <Input
                id="months_remaining"
                type="number"
                min="1"
                max="12"
                value={formData.months_remaining}
                onChange={(e) => handleInputChange('months_remaining', parseInt(e.target.value) || 0)}
                placeholder="8"
              />
            </div>
          </CardContent>
        </Card>

        {/* Year-to-Date Tracking */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Year-to-Date Tracking
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ytd_income">YTD Income (RM)</Label>
                <Input
                  id="ytd_income"
                  type="number"
                  value={formData.ytd_income}
                  onChange={(e) => handleInputChange('ytd_income', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="ytd_epf">YTD EPF (RM)</Label>
                <Input
                  id="ytd_epf"
                  type="number"
                  value={formData.ytd_epf}
                  onChange={(e) => handleInputChange('ytd_epf', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ytd_mtd">YTD MTD (RM)</Label>
                <Input
                  id="ytd_mtd"
                  type="number"
                  value={formData.ytd_mtd}
                  onChange={(e) => handleInputChange('ytd_mtd', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="ytd_zakat">YTD Zakat (RM)</Label>
                <Input
                  id="ytd_zakat"
                  type="number"
                  value={formData.ytd_zakat}
                  onChange={(e) => handleInputChange('ytd_zakat', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ytd_levy">YTD Levy (RM)</Label>
                <Input
                  id="ytd_levy"
                  type="number"
                  value={formData.ytd_levy}
                  onChange={(e) => handleInputChange('ytd_levy', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="ytd_socso">YTD SOCSO (RM)</Label>
                <Input
                  id="ytd_socso"
                  type="number"
                  value={formData.ytd_socso}
                  onChange={(e) => handleInputChange('ytd_socso', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Current Month Contributions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Current Month Contributions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="epf_monthly">EPF Monthly (RM)</Label>
                <Input
                  id="epf_monthly"
                  type="number"
                  value={formData.epf_monthly}
                  onChange={(e) => handleInputChange('epf_monthly', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="voluntary_epf">Voluntary EPF (RM)</Label>
                <Input
                  id="voluntary_epf"
                  type="number"
                  value={formData.voluntary_epf}
                  onChange={(e) => handleInputChange('voluntary_epf', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="current_month_zakat">Current Month Zakat (RM)</Label>
                <Input
                  id="current_month_zakat"
                  type="number"
                  value={formData.current_month_zakat}
                  onChange={(e) => handleInputChange('current_month_zakat', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="current_month_levy">Current Month Levy (RM)</Label>
                <Input
                  id="current_month_levy"
                  type="number"
                  value={formData.current_month_levy}
                  onChange={(e) => handleInputChange('current_month_levy', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="current_month_socso">Current Month SOCSO (RM)</Label>
                <Input
                  id="current_month_socso"
                  type="number"
                  value={formData.current_month_socso}
                  onChange={(e) => handleInputChange('current_month_socso', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="current_additional_income">Additional Income (RM)</Label>
                <Input
                  id="current_additional_income"
                  type="number"
                  value={formData.current_additional_income}
                  onChange={(e) => handleInputChange('current_additional_income', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Family Status & Reliefs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Family Status & Reliefs
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="is_married">Married</Label>
              <Switch
                id="is_married"
                checked={formData.is_married}
                onCheckedChange={(checked) => handleInputChange('is_married', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="spouse_is_working">Spouse is Working</Label>
              <Switch
                id="spouse_is_working"
                checked={formData.spouse_is_working}
                onCheckedChange={(checked) => handleInputChange('spouse_is_working', checked)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="children_u18">Children Under 18</Label>
                <Input
                  id="children_u18"
                  type="number"
                  min="0"
                  value={formData.children_u18}
                  onChange={(e) => handleInputChange('children_u18', parseInt(e.target.value) || 0)}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="children_studying_8k">Children Studying (RM8K relief)</Label>
                <Input
                  id="children_studying_8k"
                  type="number"
                  min="0"
                  value={formData.children_studying_8k}
                  onChange={(e) => handleInputChange('children_studying_8k', parseInt(e.target.value) || 0)}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="disabled_children">Disabled Children</Label>
                <Input
                  id="disabled_children"
                  type="number"
                  min="0"
                  value={formData.disabled_children}
                  onChange={(e) => handleInputChange('disabled_children', parseInt(e.target.value) || 0)}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="disabled_children_studying">Disabled Children Studying</Label>
                <Input
                  id="disabled_children_studying"
                  type="number"
                  min="0"
                  value={formData.disabled_children_studying}
                  onChange={(e) => handleInputChange('disabled_children_studying', parseInt(e.target.value) || 0)}
                  placeholder="0"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Reliefs & Benefits */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Additional Reliefs & Benefits
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ytd_additional_reliefs">YTD Additional Reliefs (RM)</Label>
                <Input
                  id="ytd_additional_reliefs"
                  type="number"
                  value={formData.ytd_additional_reliefs}
                  onChange={(e) => handleInputChange('ytd_additional_reliefs', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="current_additional_reliefs">Current Additional Reliefs (RM)</Label>
                <Input
                  id="current_additional_reliefs"
                  type="number"
                  value={formData.current_additional_reliefs}
                  onChange={(e) => handleInputChange('current_additional_reliefs', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="current_bik">Benefits in Kind (RM)</Label>
              <Input
                id="current_bik"
                type="number"
                value={formData.current_bik}
                onChange={(e) => handleInputChange('current_bik', parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Separator />

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleResetToDatabase}
            disabled={isLoadingYTD}
          >
            <Database className="h-4 w-4 mr-2" />
            {isLoadingYTD ? 'Loading...' : 'Reset to Database Values'}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {onCancel && (
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button
            onClick={handleCalculate}
            disabled={isLoading}
            className="min-w-[120px]"
          >
            <Calculator className="h-4 w-4 mr-2" />
            {isLoading ? 'Calculating...' : 'Calculate MTD'}
          </Button>
        </div>
      </div>
    </div>
  );
}; 