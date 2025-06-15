
import { GeofenceLocationItem } from "./GeofenceLocationItem";
import { GeofenceLocation } from "./types";

interface GeofenceLocationListProps {
  locations: GeofenceLocation[];
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
}

export const GeofenceLocationList = ({ locations, onDelete, onToggleStatus }: GeofenceLocationListProps) => {
  return (
    <div className="space-y-3">
      {locations.map((location) => (
        <GeofenceLocationItem 
          key={location.id} 
          location={location}
          onDelete={onDelete}
          onToggleStatus={onToggleStatus}
        />
      ))}
    </div>
  );
};
