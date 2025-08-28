import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Users, Heart, Baby, GraduationCap, Wheelchair, Save } from 'lucide-react';
import { EmployeeFamilyInfo } from '@/types/payroll';

interface EmployeeFamilyInfoFormProps {
  employeeId: string;
  initialData?: EmployeeFamilyInfo;
  onDataChange: (data: EmployeeFamilyInfo) => void;
}

export const EmployeeFamilyInfoForm: React.FC<EmployeeFamilyInfoFormProps> = ({
  employeeId,
  initialData,
  onDataChange
}) => {
  const [formData, setFormData] = useState<EmployeeFamilyInfo>({
    employee_id: employeeId,
    is_married: initialData?.is_married || false,
    spouse_is_working: initialData?.spouse_is_working || false,
    children_u18: initialData?.children_u18 || 0,
    children_studying_8k: initialData?.children_studying_8k || 0,
    disabled_children: initialData?.disabled_children || 0,
    disabled_children_studying: initialData?.disabled_children_studying || 0
  });

  const handleInputChange = (field: keyof EmployeeFamilyInfo, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    const familyInfo: EmployeeFamilyInfo = {
      ...formData,
      created_at: initialData?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    onDataChange(familyInfo);
  };

  const getTotalChildren = () => {
    return formData.children_u18 + formData.children_studying_8k + 
           formData.disabled_children + formData.disabled_children_studying;
  };

  const getTaxReliefSummary = () => {
    let reliefs = [];
    
    if (formData.is_married) reliefs.push('Spouse Relief');
    if (formData.children_u18 > 0) reliefs.push(`${formData.children_u18} Children U18`);
    if (formData.children_studying_8k > 0) reliefs.push(`${formData.children_studying_8k} Children Studying (RM8K)`);
    if (formData.disabled_children > 0) reliefs.push(`${formData.disabled_children} Disabled Children`);
    if (formData.disabled_children_studying > 0) reliefs.push(`${formData.disabled_children_studying} Disabled Children Studying`);
    
    return reliefs;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Users className="h-4 w-4" />
          Family Information & Tax Reliefs
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Manage employee family details for accurate MTD calculations and tax reliefs
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Marriage Status Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-red-500" />
            <h3 className="font-medium">Marriage Status</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="space-y-1">
                <Label className="text-sm font-medium">Married</Label>
                <p className="text-xs text-muted-foreground">Employee is married</p>
              </div>
              <Switch
                checked={formData.is_married}
                onCheckedChange={(checked) => handleInputChange('is_married', checked)}
              />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="space-y-1">
                <Label className="text-sm font-medium">Spouse Working</Label>
                <p className="text-xs text-muted-foreground">Spouse has employment income</p>
              </div>
              <Switch
                checked={formData.spouse_is_working}
                onCheckedChange={(checked) => handleInputChange('spouse_is_working', checked)}
                disabled={!formData.is_married}
              />
            </div>
          </div>

          {formData.is_married && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 text-blue-800">
                <Heart className="h-4 w-4" />
                <span className="font-medium">Marriage Relief Applied</span>
              </div>
              <p className="text-xs text-blue-600 mt-1">
                {formData.spouse_is_working 
                  ? 'Spouse relief will be calculated based on working status'
                  : 'Full spouse relief will be applied'
                }
              </p>
            </div>
          )}
        </div>

        <Separator />

        {/* Children Information Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Baby className="h-4 w-4 text-green-500" />
            <h3 className="font-medium">Children Information</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Children Under 18</Label>
              <Input
                type="number"
                min="0"
                value={formData.children_u18 || ''}
                onChange={(e) => handleInputChange('children_u18', parseInt(e.target.value) || 0)}
                placeholder="0"
              />
              <p className="text-xs text-muted-foreground">
                Standard child relief for children under 18
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Children Studying (RM8K Relief)</Label>
              <Input
                type="number"
                min="0"
                value={formData.children_studying_8k || ''}
                onChange={(e) => handleInputChange('children_studying_8k', parseInt(e.target.value) || 0)}
                placeholder="0"
              />
              <p className="text-xs text-muted-foreground">
                Additional relief for children studying in higher education
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                <Wheelchair className="h-4 w-4 inline mr-2" />
                Disabled Children
              </Label>
              <Input
                type="number"
                min="0"
                value={formData.disabled_children || ''}
                onChange={(e) => handleInputChange('disabled_children', parseInt(e.target.value) || 0)}
                placeholder="0"
              />
              <p className="text-xs text-muted-foreground">
                Enhanced relief for disabled children
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">
                <GraduationCap className="h-4 w-4 inline mr-2" />
                Disabled Children Studying
              </Label>
              <Input
                type="number"
                min="0"
                value={formData.disabled_children_studying || ''}
                onChange={(e) => handleInputChange('disabled_children_studying', parseInt(e.target.value) || 0)}
                placeholder="0"
              />
              <p className="text-xs text-muted-foreground">
                Enhanced relief for disabled children in education
              </p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Summary Section */}
        <div className="space-y-4">
          <h3 className="font-medium">Summary</h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{getTotalChildren()}</div>
              <div className="text-xs text-gray-600">Total Children</div>
            </div>
            
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{formData.children_u18}</div>
              <div className="text-xs text-gray-600">Under 18</div>
            </div>
            
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{formData.children_studying_8k}</div>
              <div className="text-xs text-gray-600">Studying (RM8K)</div>
            </div>
            
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {formData.disabled_children + formData.disabled_children_studying}
              </div>
              <div className="text-xs text-gray-600">Disabled</div>
            </div>
          </div>

          {/* Tax Relief Summary */}
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-medium text-yellow-800 mb-2">Tax Reliefs Applied</h4>
            <div className="flex flex-wrap gap-2">
              {getTaxReliefSummary().map((relief, index) => (
                <Badge key={index} variant="outline" className="bg-yellow-100 text-yellow-800">
                  {relief}
                </Badge>
              ))}
              {getTaxReliefSummary().length === 0 && (
                <span className="text-sm text-yellow-600">No tax reliefs applicable</span>
              )}
            </div>
            <p className="text-xs text-yellow-600 mt-2">
              These reliefs will be automatically calculated in Python MTD calculations
            </p>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave} className="min-w-[120px]">
            <Save className="h-4 w-4 mr-2" />
            Save Family Info
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
