
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { EPFCategoryService } from "@/services/epf/epf-category-service";
import { EPFCategory, AgeGroup } from "@/types/payroll";
import { Save, Info, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface EPFCategoryOverrideProps {
  employeeId: string;
  nationality?: string;
  dateOfBirth?: string;
  currentCategory?: string;
  currentAgeGroup?: string;
  currentOverride?: boolean;
  onUpdate: () => void;
}

export const EPFCategoryOverride = ({
  employeeId,
  nationality,
  dateOfBirth,
  currentCategory,
  currentAgeGroup,
  currentOverride,
  onUpdate
}: EPFCategoryOverrideProps) => {
  const [isOverrideEnabled, setIsOverrideEnabled] = useState(currentOverride || false);
  const [selectedCategory, setSelectedCategory] = useState<EPFCategory | ''>('');
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<AgeGroup | ''>('');
  const [autoCategory, setAutoCategory] = useState<{category: EPFCategory; ageGroup: AgeGroup; age: number} | null>(null);
  const [isSaving, setSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadEmployeeEPFData();
  }, [employeeId, nationality, dateOfBirth]);

  const loadEmployeeEPFData = async () => {
    if (!nationality || !dateOfBirth) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      
      // Get auto-determined category
      const autoDetermined = EPFCategoryService.determineEmployeeCategory(nationality, dateOfBirth);
      setAutoCategory(autoDetermined);
      
      // Set current values
      setSelectedCategory((currentCategory as EPFCategory) || '');
      setSelectedAgeGroup((currentAgeGroup as AgeGroup) || '');
      setIsOverrideEnabled(currentOverride || false);
      
    } catch (error) {
      console.error('Error loading EPF category data:', error);
      toast.error('Failed to load EPF category data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      const updateData: any = {
        epf_category_override: isOverrideEnabled,
        epf_category: isOverrideEnabled ? selectedCategory || null : null,
        epf_age_group: isOverrideEnabled ? selectedAgeGroup || null : null,
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('employees')
        .update(updateData)
        .eq('id', employeeId);

      if (error) throw error;

      toast.success('EPF category settings saved successfully');
      onUpdate();
      
    } catch (error) {
      console.error('Error saving EPF category override:', error);
      toast.error('Failed to save EPF category settings');
    } finally {
      setSaving(false);
    }
  };

  const getCategoryDisplay = (category: EPFCategory, ageGroup: AgeGroup) => {
    const categoryLabels: Record<EPFCategory, string> = {
      'malaysian': 'Malaysian',
      'non_malaysian_pr': 'Permanent Resident',
      'non_malaysian_registered_before_1998': 'Non-Malaysian (EPF reg. before 1 Aug 1998)',
      'non_malaysian_registered_after_1998': 'Non-Malaysian (EPF reg. from 1 Aug 1998)'
    };
    
    const ageLabels: Record<AgeGroup, string> = {
      'below_60': 'Below 60 years',
      'above_60': '60+ years'
    };
    
    return `${categoryLabels[category]} - ${ageLabels[ageGroup]}`;
  };

  const getEPFTableCategory = (category: EPFCategory, ageGroup: AgeGroup) => {
    if ((category === 'malaysian' || category === 'non_malaysian_pr' || category === 'non_malaysian_registered_before_1998') && ageGroup === 'below_60') {
      return 'A';
    } else if (category === 'non_malaysian_registered_after_1998' && ageGroup === 'below_60') {
      return 'B';
    } else if ((category === 'non_malaysian_pr' || category === 'non_malaysian_registered_before_1998') && ageGroup === 'above_60') {
      return 'C';
    } else if (category === 'non_malaysian_registered_after_1998' && ageGroup === 'above_60') {
      return 'D';
    } else if (category === 'malaysian' && ageGroup === 'above_60') {
      return 'E';
    }
    return 'Unknown';
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin" />
            Loading EPF Category Settings...
          </CardTitle>
        </CardHeader>
      </Card>
    );
  }

  if (!nationality || !dateOfBirth) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>EPF Category Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Employee nationality and date of birth are required to configure EPF category settings.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Info className="w-5 h-5" />
          EPF Category Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Auto-determined Category Display */}
        {autoCategory && (
          <div className="space-y-3">
            <h4 className="font-medium text-sm">Auto-Determined Category:</h4>
            <div className="bg-blue-50 p-3 rounded-lg border">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{getCategoryDisplay(autoCategory.category, autoCategory.ageGroup)}</div>
                  <div className="text-sm text-muted-foreground">Age: {autoCategory.age} years</div>
                </div>
                <Badge variant="outline">Category {getEPFTableCategory(autoCategory.category, autoCategory.ageGroup)}</Badge>
              </div>
            </div>
          </div>
        )}

        {/* Manual Override Toggle */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="override-toggle" className="text-sm font-medium">
                Manual EPF Category Override
              </Label>
              <p className="text-xs text-muted-foreground">
                Enable to manually set EPF category instead of auto-determination
              </p>
            </div>
            <Switch
              id="override-toggle"
              checked={isOverrideEnabled}
              onCheckedChange={setIsOverrideEnabled}
            />
          </div>
        </div>

        {/* Manual Category Selection */}
        {isOverrideEnabled && (
          <div className="space-y-4 p-4 border rounded-lg bg-yellow-50">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription className="text-sm">
                <strong>EPF Category Definitions:</strong>
                <ul className="list-disc ml-4 mt-2 space-y-1">
                  <li><strong>Category A:</strong> Malaysian OR Permanent Residents OR Non-Malaysians (EPF registered before 1 Aug 1998) and below 60 years</li>
                  <li><strong>Category B:</strong> Non-Malaysians (EPF registered from 1 Aug 1998) and below 60 years</li>
                  <li><strong>Category C:</strong> Permanent Residents OR Non-Malaysians (EPF registered before 1 Aug 1998) and 60+ years</li>
                  <li><strong>Category D:</strong> Non-Malaysians (EPF registered from 1 Aug 1998) and 60+ years</li>
                  <li><strong>Category E:</strong> Malaysians only and 60+ years</li>
                </ul>
              </AlertDescription>
            </Alert>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="manual-category">EPF Category</Label>
                <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as EPFCategory)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="malaysian">Malaysian</SelectItem>
                    <SelectItem value="non_malaysian_pr">Permanent Resident</SelectItem>
                    <SelectItem value="non_malaysian_registered_before_1998">Non-Malaysian (EPF reg. before 1 Aug 1998)</SelectItem>
                    <SelectItem value="non_malaysian_registered_after_1998">Non-Malaysian (EPF reg. from 1 Aug 1998)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="manual-age-group">Age Group</Label>
                <Select value={selectedAgeGroup} onValueChange={(value) => setSelectedAgeGroup(value as AgeGroup)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select age group" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="below_60">Below 60 years</SelectItem>
                    <SelectItem value="above_60">60+ years</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {selectedCategory && selectedAgeGroup && (
              <div className="bg-white p-3 rounded border">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{getCategoryDisplay(selectedCategory, selectedAgeGroup)}</div>
                    <div className="text-sm text-muted-foreground">Manual Override</div>
                  </div>
                  <Badge>Category {getEPFTableCategory(selectedCategory, selectedAgeGroup)}</Badge>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save EPF Settings'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
