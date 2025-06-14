
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, X, LucideIcon } from "lucide-react";

interface ManageableListSettingsProps {
  title: string;
  description: string;
  icon: LucideIcon;
  items: string[];
  onItemsChange: (items: string[]) => void;
  placeholder?: string;
}

export const ManageableListSettings = ({ 
  title, 
  description, 
  icon: Icon, 
  items, 
  onItemsChange,
  placeholder = "Add new item"
}: ManageableListSettingsProps) => {
  const { toast } = useToast();
  const [newItem, setNewItem] = useState("");

  const addItem = () => {
    if (newItem.trim() && !items.includes(newItem.trim())) {
      const updatedItems = [...items, newItem.trim()];
      onItemsChange(updatedItems);
      setNewItem("");
      toast({
        title: "Item Added",
        description: `${newItem} has been added to ${title.toLowerCase()}.`,
      });
    }
  };

  const removeItem = (item: string) => {
    const updatedItems = items.filter(i => i !== item);
    onItemsChange(updatedItems);
    toast({
      title: "Item Removed",
      description: `${item} has been removed from ${title.toLowerCase()}.`,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Icon className="w-5 h-5" />
          <span>{title}</span>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex space-x-2">
          <Input
            placeholder={placeholder}
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addItem()}
          />
          <Button onClick={addItem} size="icon">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {items.map((item) => (
            <Badge key={item} variant="secondary" className="flex items-center space-x-1">
              <span>{item}</span>
              <button 
                onClick={() => removeItem(item)}
                className="ml-1 hover:text-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
