
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calculator, User, FileText, TrendingUp } from 'lucide-react';
import { MTDCalculator } from '@/components/hr/payroll/MTDCalculator';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import type { EmployeeForMTD } from '@/services/payroll/enhanced-mtd-service';

interface Employee {
  id: string;
  full_name: string;
  basic_salary: number;
  tax_category: 'KA1' | 'KA2' | 'KA3';
  children_count: number;
  is_disabled: boolean;
  spouse_is_disabled: boolean;
  resident_status: 'resident' | 'non_resident';
  special_category?: 'REP' | 'KNOWLEDGE_WORKER' | null;
  epf_rate: number;
  ytd_salary: number;
  ytd_mtd: number;
  months_worked: number;
  // Enhanced fields using database column names
  is_married?: boolean;
  spouse_is_working?: boolean;
  number_of_children?: number;
  remaining_months?: number;
  mtd_accumulated?: number;
  epf_current_month?: number;
  epf_accumulated_ytd?: number;
  zakat_current_month?: number;
  zakat_accumulated_ytd?: number;
  mtd_accumulated_ytd?: number;
  zakat_amount?: number; // Keep for backward compatibility
  epf_monthly_contribution?: number; // Keep for backward compatibility
  zakat_accumulated?: number; // Keep for backward compatibility
}

interface EmployeeTaxTabProps {
  employee: Employee;
  onUpdate: (updatedEmployee: Partial<Employee>) => void;
}

export const EmployeeTaxTab: React.FC<EmployeeTaxTabProps> = ({ employee, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Employee>(employee);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setFormData(employee);
  }, [employee]);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('employees')
        .update({
          basic_salary: formData.basic_salary,
          tax_category: formData.tax_category,
          children_count: formData.children_count,
          is_disabled: formData.is_disabled,
          spouse_is_disabled: formData.spouse_is_disabled,
          resident_status: formData.resident_status,
          special_category: formData.special_category,
          epf_rate: formData.epf_rate,
          // Enhanced fields - using database column names
          is_married: formData.is_married,
          spouse_is_working: formData.spouse_is_working,
          number_of_children: formData.number_of_children,
          remaining_months: formData.remaining_months,
          mtd_accumulated: formData.mtd_accumulated,
          epf_current_month: formData.epf_current_month,
          epf_accumulated_ytd: formData.epf_accumulated_ytd,
          zakat_current_month: formData.zakat_current_month,
          zakat_accumulated_ytd: formData.zakat_accumulated_ytd,
          mtd_accumulated_ytd: formData.mtd_accumulated_ytd,
          // Keep backward compatibility fields
          zakat_amount: formData.zakat_amount || formData.zakat_current_month || 0,
          epf_monthly_contribution: formData.epf_monthly_contribution || formData.epf_current_month || 0
        })
        .eq('id', employee.id);

      if (error) throw error;

      onUpdate(formData);
      setIsEditing(false);
      toast({
        title: "Success",
        description: "Employee tax information updated successfully",
      });
    } catch (error) {
      console.error('Error updating employee:', error);
      toast({
        title: "Error",
        description: "Failed to update employee tax information",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData(employee);
    setIsEditing(false);
  };

  const employeeForMTD: EmployeeForMTD = {
    id: formData.id,
    full_name: formData.full_name, // Add missing full_name property
    basic_salary: formData.basic_salary,
    tax_category: formData.tax_category,
    children_count: formData.children_count,
    is_disabled: formData.is_disabled,
    spouse_is_disabled: formData.spouse_is_disabled,
    resident_status: formData.resident_status,
    special_category: formData.special_category,
    epf_rate: formData.epf_rate,
    ytd_salary: formData.ytd_salary,
    ytd_mtd: formData.ytd_mtd,
    months_worked: formData.months_worked,
    // Enhanced fields using database column names
    is_married: formData.is_married,
    spouse_is_working: formData.spouse_is_working,
    number_of_children: formData.number_of_children,
    remaining_months: formData.remaining_months,
    mtd_accumulated: formData.mtd_accumulated,
    epf_current_month: formData.epf_current_month,
    epf_accumulated_ytd: formData.epf_accumulated_ytd,
    zakat_current_month: formData.zakat_current_month,
    zakat_accumulated_ytd: formData.zakat_accumulated_ytd,
    mtd_accumulated_ytd: formData.mtd_accumulated_ytd
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList>
          <TabsTrigger value="profile">Tax Profile</TabsTrigger>
          <TabsTrigger value="calculator">Enhanced MTD Calculator</TabsTrigger>
          <TabsTrigger value="history">Tax History</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Enhanced Tax Profile - {employee.full_name}
                </CardTitle>
                <div className="flex gap-2">
                  {isEditing ? (
                    <>
                      <Button variant="outline" onClick={handleCancel}>
                        Cancel
                      </Button>
                      <Button onClick={handleSave} disabled={isLoading}>
                        {isLoading ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </>
                  ) : (
                    <Button onClick={() => setIsEditing(true)}>
                      Edit Profile
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Basic Tax Information */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="basic_salary">Basic Salary (RM)</Label>
                  {isEditing ? (
                    <Input
                      id="basic_salary"
                      type="number"
                      value={formData.basic_salary}
                      onChange={(e) => setFormData({ ...formData, basic_salary: parseFloat(e.target.value) || 0 })}
                      step="0.01"
                    />
                  ) : (
                    <div className="h-10 flex items-center px-3 border rounded-md bg-muted">
                      RM{formData.basic_salary?.toLocaleString() || '0'}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tax_category">Tax Category</Label>
                  {isEditing ? (
                    <Select 
                      value={formData.tax_category} 
                      onValueChange={(value) => setFormData({ ...formData, tax_category: value as 'KA1' | 'KA2' | 'KA3' })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="KA1">KA1 - Single/Widow/Divorcee</SelectItem>
                        <SelectItem value="KA2">KA2 - Married (spouse not working)</SelectItem>
                        <SelectItem value="KA3">KA3 - Married (spouse working)</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="h-10 flex items-center">
                      <Badge variant="secondary">{formData.tax_category}</Badge>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="children_count">Number of Children</Label>
                  {isEditing ? (
                    <Input
                      id="children_count"
                      type="number"
                      value={formData.children_count}
                      onChange={(e) => setFormData({ ...formData, children_count: parseInt(e.target.value) || 0 })}
                      min="0"
                    />
                  ) : (
                    <div className="h-10 flex items-center px-3 border rounded-md bg-muted">
                      {formData.children_count || 0}
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              {/* Enhanced Marriage and Family Status */}
              <div className="space-y-4">
                <h3 className="font-medium">Marriage and Family Status</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="is_married"
                        checked={formData.is_married || false}
                        onCheckedChange={(checked) => isEditing && setFormData({ ...formData, is_married: checked })}
                        disabled={!isEditing}
                      />
                      <Label htmlFor="is_married">Married</Label>
                    </div>

                    {formData.is_married && (
                      <div className="flex items-center space-x-2 ml-6">
                        <Switch
                          id="spouse_is_working"
                          checked={formData.spouse_is_working || false}
                          onCheckedChange={(checked) => isEditing && setFormData({ ...formData, spouse_is_working: checked })}
                          disabled={!isEditing}
                        />
                        <Label htmlFor="spouse_is_working">Spouse is working</Label>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="is_disabled"
                        checked={formData.is_disabled || false}
                        onCheckedChange={(checked) => isEditing && setFormData({ ...formData, is_disabled: checked })}
                        disabled={!isEditing}
                      />
                      <Label htmlFor="is_disabled">Employee is disabled (Additional RM7,000 relief)</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="spouse_is_disabled"
                        checked={formData.spouse_is_disabled || false}
                        onCheckedChange={(checked) => isEditing && setFormData({ ...formData, spouse_is_disabled: checked })}
                        disabled={!isEditing || !formData.is_married}
                      />
                      <Label htmlFor="spouse_is_disabled">Spouse is disabled (Additional RM6,000 relief)</Label>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Enhanced Year-to-Date Information */}
              <div className="space-y-4">
                <h3 className="font-medium">Year-to-Date Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>YTD Salary</Label>
                    <div className="h-10 flex items-center px-3 border rounded-md bg-muted">
                      RM{(formData.ytd_salary || 0).toLocaleString()}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>YTD MTD</Label>
                    <div className="h-10 flex items-center px-3 border rounded-md bg-muted">
                      RM{(formData.ytd_mtd || 0).toFixed(2)}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Months Worked</Label>
                    <div className="h-10 flex items-center px-3 border rounded-md bg-muted">
                      {formData.months_worked || 0}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Remaining Months</Label>
                    <div className="h-10 flex items-center px-3 border rounded-md bg-muted">
                      {formData.remaining_months || 0}
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Enhanced EPF and Zakat Information */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="epf_rate">EPF Rate (%)</Label>
                  {isEditing ? (
                    <Input
                      id="epf_rate"
                      type="number"
                      value={formData.epf_rate || 0}
                      onChange={(e) => setFormData({ ...formData, epf_rate: parseFloat(e.target.value) || 0 })}
                      step="0.01"
                      max="11"
                      min="0"
                    />
                  ) : (
                    <div className="h-10 flex items-center px-3 border rounded-md bg-muted">
                      {formData.epf_rate || 0}%
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>EPF YTD Accumulated</Label>
                  <div className="h-10 flex items-center px-3 border rounded-md bg-muted">
                    RM{(formData.epf_accumulated_ytd || 0).toFixed(2)}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Monthly EPF Contribution</Label>
                  <div className="h-10 flex items-center px-3 border rounded-md bg-muted">
                    RM{(formData.epf_current_month || 0).toFixed(2)}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="zakat_current_month">Monthly Zakat (RM)</Label>
                  {isEditing ? (
                    <Input
                      id="zakat_current_month"
                      type="number"
                      value={formData.zakat_current_month || 0}
                      onChange={(e) => setFormData({ ...formData, zakat_current_month: parseFloat(e.target.value) || 0 })}
                      step="0.01"
                      min="0"
                    />
                  ) : (
                    <div className="h-10 flex items-center px-3 border rounded-md bg-muted">
                      RM{(formData.zakat_current_month || 0).toFixed(2)}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Zakat YTD Accumulated</Label>
                  <div className="h-10 flex items-center px-3 border rounded-md bg-muted">
                    RM{(formData.zakat_accumulated_ytd || 0).toFixed(2)}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>MTD YTD Accumulated</Label>
                  <div className="h-10 flex items-center px-3 border rounded-md bg-muted">
                    RM{(formData.mtd_accumulated_ytd || 0).toFixed(2)}
                  </div>
                </div>
              </div>

              <Separator />

              {/* Residency and Special Categories */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="resident_status">Residency Status</Label>
                  {isEditing ? (
                    <Select 
                      value={formData.resident_status} 
                      onValueChange={(value) => setFormData({ ...formData, resident_status: value as 'resident' | 'non_resident' })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="resident">Resident</SelectItem>
                        <SelectItem value="non_resident">Non-Resident</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="h-10 flex items-center">
                      <Badge variant={formData.resident_status === 'resident' ? 'default' : 'destructive'}>
                        {formData.resident_status}
                      </Badge>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="special_category">Special Category</Label>
                  {isEditing ? (
                    <Select 
                      value={formData.special_category || ''} 
                      onValueChange={(value) => setFormData({ 
                        ...formData, 
                        special_category: value === '' ? null : value as 'REP' | 'KNOWLEDGE_WORKER' 
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="None" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">None</SelectItem>
                        <SelectItem value="REP">REP (Resident Expert Program)</SelectItem>
                        <SelectItem value="KNOWLEDGE_WORKER">Knowledge Worker</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="h-10 flex items-center">
                      {formData.special_category ? (
                        <Badge variant="outline">{formData.special_category}</Badge>
                      ) : (
                        <span className="text-muted-foreground">None</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calculator">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Enhanced MTD Calculator (LHDN 2025)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <MTDCalculator 
                employee={employeeForMTD}
                onCalculationComplete={(result) => {
                  console.log('Enhanced MTD Calculation Result:', result);
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Enhanced Tax Calculation History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Enhanced tax calculation history will be displayed here.</p>
                <p className="text-sm">This feature will show monthly MTD calculations with progressive tax breakdown and annual summaries using LHDN 2025 structure.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
