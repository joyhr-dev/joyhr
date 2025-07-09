
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Save, RotateCcw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { EPFCalculationService } from "@/services/epfCalculationService";
import type { Employee } from "@/hooks/useEmployeeData";

interface EPFCategoryOverrideProps {
  employee: Employee;
  onEmployeeUpdated: () => void;
}

export const EPFCategoryOverride = ({ employee, onEmployeeUpdated }: EPFCategoryOverrideProps) => {
  const [isOverrideEnabled, setIsOverrideEnabled] = useState(employee.epf_category_override || false);
  const [selectedCategory, setSelectedCategory] = useState(employee.epf_category || '');
  const [selectedAgeGroup, setSelectedAgeGroup] = useState(employee.epf_age_group || '');
  const [isLoading, setIsLoading] = useState(false);
  const [autoDetectedCategory, setAutoDetectedCategory] = useState<{
    category: string;
    ageGroup: string;
  } | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Calculate what the system would automatically determine
    if (employee.nationality && employee.date_of_birth) {
      const detected = EPFCalculationService.determineEmployeeCategory(
        employee.nationality, 
        employee.date_of_birth
      );
      setAutoDetectedCategory(detected);
    }
  }, [employee.nationality, employee.date_of_birth]);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('employees')
        .update({
          epf_category: selectedCategory,
          epf_age_group: selectedAgeGroup,
          epf_category_override: isOverrideEnabled,
          updated_at: new Date().toISOString()
        })
        .eq('id', employee.id);

      if (error) throw error;

      toast({
        title: "EPF Category Updated",
        description: "Employee EPF category settings have been saved successfully.",
      });

      onEmployeeUpdated();
    } catch (error: any) {
      console.error('Error updating EPF category:', error);
      toast({
        title: "Error",
        description: "Failed to update EPF category settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetToAuto = () => {
    if (autoDetectedCategory) {
      setSelectedCategory(autoDetectedCategory.category);
      setSelectedAgeGroup(autoDetectedCategory.ageGroup);
      setIsOverrideEnabled(false);
    }
  };

  const getCategoryDisplay = (category: string, ageGroup: string) => {
    if (category === 'malaysian' && ageGroup === 'below_60') return 'Malaysian below 60';
    if (category === 'non_malaysian' && ageGroup === 'below_60') return 'Non-Malaysian below 60';
    if (category === 'non_malaysian_pr' && ageGroup === 'above_60') return 'Permanent Resident above 60';
    if (category === 'non_malaysian' && ageGroup === 'above_60') return 'Non-Malaysian above 60';
    if (category === 'malaysian' && ageGroup === 'above_60') return 'Malaysian above 60';
    return `${category} ${ageGroup}`;
  };

  const hasChanges = 
    isOverrideEnabled !== (employee.epf_category_override || false) ||
    selectedCategory !== (employee.epf_category || '') ||
    selectedAgeGroup !== (employee.epf_age_group || '');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          EPF Category Management
        </CardTitle>
        <CardDescription>
          Override the automatic EPF category determination for special cases or corrections.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Auto-detected vs Current */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Auto-Detected Category</Label>
            {autoDetectedCategory ? (
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                {getCategoryDisplay(autoDetectedCategory.category, autoDetectedCategory.ageGroup)}
              </Badge>
            ) : (
              <Badge variant="outline" className="bg-gray-50 text-gray-500">
                Unable to auto-detect
              </Badge>
            )}
            <p className="text-xs text-gray-500">
              Based on nationality: {employee.nationality || 'Not specified'} and age from DOB
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Current Active Category</Label>
            {selectedCategory && selectedAgeGroup ? (
              <Badge 
                variant="outline" 
                className={isOverrideEnabled 
                  ? "bg-amber-50 text-amber-700 border-amber-200" 
                  : "bg-blue-50 text-blue-700 border-blue-200"
                }
              >
                {getCategoryDisplay(selectedCategory, selectedAgeGroup)}
                {isOverrideEnabled && " (Manual Override)"}
              </Badge>
            ) : (
              <Badge variant="outline" className="bg-gray-50 text-gray-500">
                Not configured
              </Badge>
            )}
          </div>
        </div>

        {/* Override Toggle */}
        <div className="flex items-center space-x-2 p-3 bg-amber-50 rounded-lg">
          <Switch
            id="override-toggle"
            checked={isOverrideEnabled}
            onCheckedChange={setIsOverrideEnabled}
          />
          <Label htmlFor="override-toggle" className="font-medium">
            Enable Manual Override
          </Label>
          <p className="text-sm text-gray-600 ml-2">
            Use manual settings instead of auto-detection
          </p>
        </div>

        {/* Manual Selection Controls */}
        {isOverrideEnabled && (
          <div className="space-y-4 p-4 border border-amber-200 rounded-lg bg-amber-50/50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="epf-category">EPF Category</Label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger id="epf-category">
                    <SelectValue placeholder="Select EPF category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="malaysian">Malaysian</SelectItem>
                    <SelectItem value="non_malaysian">Non-Malaysian</SelectItem>
                    <SelectItem value="non_malaysian_pr">Non-Malaysian Permanent Resident</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="age-group">Age Group</Label>
                <Select value={selectedAgeGroup} onValueChange={setSelectedAgeGroup}>
                  <SelectTrigger id="age-group">
                    <SelectValue placeholder="Select age group" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="below_60">Below 60 years</SelectItem>
                    <SelectItem value="above_60">60 years and above</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="bg-amber-100 p-3 rounded border border-amber-200">
              <p className="text-sm text-amber-800">
                <strong>Warning:</strong> Manual overrides should only be used for special cases or when 
                the automatic detection is incorrect. This will affect payroll calculations.
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between pt-4">
          <Button
            variant="outline"
            onClick={handleResetToAuto}
            disabled={!autoDetectedCategory || isLoading}
            className="flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Reset to Auto-Detect
          </Button>

          <Button
            onClick={handleSave}
            disabled={!hasChanges || isLoading || (isOverrideEnabled && (!selectedCategory || !selectedAgeGroup))}
            className="flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {isLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>

        {/* Help Text */}
        <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded">
          <strong>EPF Category Reference:</strong>
          <ul className="mt-1 space-y-1">
            <li>• <strong>Malaysian below 60:</strong> 11% employee, 12% employer contribution</li>
            <li>• <strong>Non-Malaysian below 60:</strong> 11% employee, RM5 fixed employer</li>
            <li>• <strong>Malaysian above 60:</strong> 0% employee, 4% employer contribution</li>
            <li>• <strong>Non-Malaysian above 60:</strong> 5.5% employee, RM5 fixed employer</li>
            <li>• <strong>PR above 60:</strong> 5.5% employee, 6% employer contribution</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
