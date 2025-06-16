
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity } from "lucide-react";

interface ActivitySelectionCardProps {
  activities: string[];
  workActivity: string;
  onActivityChange: (activity: string) => void;
}

export const ActivitySelectionCard = ({
  activities,
  workActivity,
  onActivityChange,
}: ActivitySelectionCardProps) => {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Activity className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          <span>Select Activity for Clock-In</span>
        </CardTitle>
        <CardDescription>Choose your activity before clocking in.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {activities.map((activity) => (
            <Button
              key={activity}
              variant={workActivity === activity ? "default" : "outline"}
              onClick={() => onActivityChange(activity)}
              className="h-12"
            >
              {activity}
            </Button>
          ))}
        </div>
        {activities.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No activities configured. Please contact your administrator.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
