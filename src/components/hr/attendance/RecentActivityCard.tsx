
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock } from "lucide-react";

interface ActivityItem {
  id: number;
  employee: string;
  action: string;
  time: string;
  location: string;
}

interface RecentActivityCardProps {
  recentActivity: ActivityItem[];
}

export const RecentActivityCard = ({ recentActivity }: RecentActivityCardProps) => {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Clock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          <span>Recent Activity</span>
        </CardTitle>
        <CardDescription>Latest clock-in/out activities</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentActivity.map((activity) => (
            <div key={activity.id} className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className={`w-2 h-2 rounded-full ${
                activity.action === 'Clock In' ? 'bg-green-500' :
                activity.action === 'Clock Out' ? 'bg-red-500' :
                'bg-yellow-500'
              }`} />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {activity.employee}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {activity.action} at {activity.location}
                </p>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {activity.time}
              </span>
            </div>
          ))}
        </div>
        <Button variant="outline" className="w-full mt-4">
          View All Activities
        </Button>
      </CardContent>
    </Card>
  );
};
