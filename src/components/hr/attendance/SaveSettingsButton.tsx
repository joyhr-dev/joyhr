
import { Button } from "@/components/ui/button";
import { Loader2, Settings } from "lucide-react";

interface SaveSettingsButtonProps {
  isSaving: boolean;
  onSave: () => void;
}

export const SaveSettingsButton = ({ isSaving, onSave }: SaveSettingsButtonProps) => {
  return (
    <div className="flex justify-end mt-6">
      <Button onClick={onSave} className="bg-green-600 hover:bg-green-700" disabled={isSaving}>
        {isSaving ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <Settings className="w-4 h-4 mr-2" />
        )}
        {isSaving ? 'Saving...' : 'Save All Settings'}
      </Button>
    </div>
  );
};
