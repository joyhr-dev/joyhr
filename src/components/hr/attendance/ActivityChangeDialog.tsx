
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Activity, Loader2 } from 'lucide-react';
import { AttendanceRecord } from '@/types/attendance';

interface ActivityChangeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRecord: AttendanceRecord | null;
  activities: string[];
  isChanging: boolean;
  onActivityChange: (newActivity: string, notes?: string) => Promise<boolean>;
}

export const ActivityChangeDialog = ({
  open,
  onOpenChange,
  currentRecord,
  activities,
  isChanging,
  onActivityChange,
}: ActivityChangeDialogProps) => {
  const [selectedActivity, setSelectedActivity] = useState('');
  const [notes, setNotes] = useState('');

  const handleChange = async () => {
    if (!selectedActivity || !currentRecord) return;

    const success = await onActivityChange(selectedActivity, notes);
    if (success) {
      onOpenChange(false);
      setSelectedActivity('');
      setNotes('');
    }
  };

  const availableActivities = activities.filter(
    activity => activity !== currentRecord?.activity_type
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <span>Change Work Activity</span>
          </DialogTitle>
          <DialogDescription>
            Currently working on: <strong>{currentRecord?.activity_type}</strong>
            <br />
            Select a new activity to switch to.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-2">
            {availableActivities.map((activity) => (
              <Button
                key={activity}
                variant={selectedActivity === activity ? "default" : "outline"}
                onClick={() => setSelectedActivity(activity)}
                className="h-12 text-sm"
              >
                {activity}
              </Button>
            ))}
          </div>
          
          {availableActivities.length === 0 && (
            <div className="text-center py-4 text-gray-500 dark:text-gray-400">
              <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No other activities available</p>
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Notes (optional)
            </label>
            <Textarea
              placeholder="Add a note about why you're changing activities..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleChange} 
            disabled={!selectedActivity || isChanging}
          >
            {isChanging ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              'Change Activity'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
