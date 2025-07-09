
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { User, Calendar, Settings } from "lucide-react";

interface EPFCategoryOverrideProps {
  employeeId: string;
  nationality?: string;
  dateOfBirth?: string;
  currentCategory?: string;
  currentAgeGroup?: string;
  currentOverride?: boolean;
  onUpdate?: () => void;
}

export const EPFCategoryOverride = ({
  employeeId,
  nationality = "Malaysian",
  dateOfBirth,
  currentCategory,
  currentAgeGroup,
  currentOverride = false,
  onUpdate
}: EPFCategoryOverrideProps) => {
  const [isOverrideEnabled, setIsOverrideEnabled] = useState(currentOverride);
  const [selectedCategory, setSelectedCategory] = useState(currentCategory || "");
  const [selectedAgeGroup, setSelectedAgeGroup] = useState(currentAgeGroup || "");
  const [isLoading, setIsLoading] = useState(false);
  const [calculatedAge, setCalculatedAge] = useState<number | null>(null);
  const [autoCategory, setAutoCategory] = useState<string>("");
  const [autoAgeGroup, setAutoAgeGroup] = useState<string>("");
  const { toast } = useToast();

  // Calculate age and auto-determined category
  useEffect(() => {
    if (dateOfBirth) {
      const today = new Date();
      const birthDate = new Date(dateOfBirth);
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age = age - 1;
      }
      
      setCalculatedAge(age);
      
      // Auto-determine category
      const ageGroup = age >= 60 ? 'above_60' : 'below_60';
      setAutoAgeGroup(ageGroup);
      
      const nationalityLower = nationality?.toLowerCase() || '';
      let category = 'malaysian';
      if (nationalityLower.includes('permanent resident') || nationalityLower.includes('pr')) {
        category = 'non_malaysian_pr';
      } else if (!nationalityLower.includes('malaysian') && !nationalityLower.includes('malaysia')) {
        category = 'non_malaysian';
      }
      setAutoCategory(category);
    }
  }, [dateOfBirth, nationality]);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('employees')
        .update({
          epf_category_override: isOverrideEnabled,
          epf_category: isOverrideEnabled ? selectedCategory : null,
          epf_age_group: isOverrideEnabled ? selectedAgeGroup : null,
        })
        .eq('id', employeeId);

      if (error) throw error;

      toast({
        title: "EPF Category Updated",
        description: isOverrideEnabled 
          ? `Manual override applied: ${selectedCategory} ${selectedAgeGroup}`
          : "Auto-determination restored",
      });

      onUpdate?.();
    } catch (error) {
      console.error('Error updating EPF category:', error);
      toast({
        title: "Error",
        description: "Failed to update EPF category",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          EPF Category Management
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Employee Age Display */}
        <div className="p-4 bg-muted/50 rounded-lg border">
          <div className="flex items-center gap-2 mb-2">
            <User className="w-4 h-4" />
            <Label className="font-medium">Employee Information</Label>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Date of Birth</p>
              <Input 
                value={dateOfBirth || 'Not set'} 
                disabled 
                className="bg-background"
              />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Calculated Age</p>
              <div className="flex items-center gap-2">
                <Input 
                  value={calculatedAge !== null ? `${calculatedAge} years` : 'Unknown'} 
                  disabled 
                  className="bg-background"
                />
                {calculatedAge !== null && (
                  <Badge variant={calculatedAge >= 60 ? "destructive" : "default"}>
                    {calculatedAge >= 60 ? 'Above 60' : 'Below 60'}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Auto-Determined Category */}
        <div className="p-4 border rounded-lg">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-4 h-4" />
            <Label className="font-medium">Auto-Determined EPF Category</Label>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Category</p>
              <Input 
                value={autoCategory} 
                disabled 
                className="bg-green-50 border-green-200"
              />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Age Group</p>
              <Input 
                value={autoAgeGroup} 
                disabled 
                className="bg-green-50 border-green-200"
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Based on nationality: "{nationality}" and age: {calculatedAge} years
          </p>
        </div>

        {/* Manual Override Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="override-switch" className="font-medium">
                Manual EPF Category Override
              </Label>
              <p className="text-sm text-muted-foreground">
                Enable to manually set EPF category instead of auto-determination
              </p>
            </div>
            <Switch
              id="override-switch"
              checked={isOverrideEnabled}
              onCheckedChange={setIsOverrideEnabled}
            />
          </div>

          {isOverrideEnabled && (
            <div className="p-4 border-2 border-orange-200 bg-orange-50 rounded-lg space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-orange-100">Manual Override Active</Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>EPF Category</Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="malaysian">Malaysian</SelectItem>
                      <SelectItem value="non_malaysian">Non-Malaysian</SelectItem>
                      <SelectItem value="non_malaysian_pr">Non-Malaysian PR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Age Group</Label>
                  <Select value={selectedAgeGroup} onValueChange={setSelectedAgeGroup}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select age group" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="below_60">Below 60</SelectItem>
                      <SelectItem value="above_60">Above 60</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
        </div>

        <Button 
          onClick={handleSave} 
          disabled={isLoading || (isOverrideEnabled && (!selectedCategory || !selectedAgeGroup))}
          className="w-full"
        >
          {isLoading ? "Saving..." : "Save EPF Category Settings"}
        </Button>
      </CardContent>
    </Card>
  );
};
