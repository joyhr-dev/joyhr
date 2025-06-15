
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Trash2 } from "lucide-react";
import { GeofenceLocation } from "./types";

interface GeofenceLocationItemProps {
  location: GeofenceLocation;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
}

export const GeofenceLocationItem = ({ location, onDelete, onToggleStatus }: GeofenceLocationItemProps) => {
  return (
    <div className="p-3 border rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-medium text-gray-900 dark:text-gray-100">{location.name}</h4>
        <div className="flex items-center space-x-2">
          <Switch 
            checked={location.isActive}
            onCheckedChange={() => onToggleStatus(location.id)}
            aria-label={`Toggle status for ${location.name}`}
          />
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onDelete(location.id)}
            aria-label={`Delete ${location.name}`}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400">{location.address}</p>
      <p className="text-xs text-gray-500 dark:text-gray-500">
        Radius: {location.radius}m | Lat: {location.latitude.toFixed(4)}, Lng: {location.longitude.toFixed(4)}
      </p>
    </div>
  );
};
