
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Clock, TrendingUp, Calendar } from "lucide-react";

interface LeaveStats {
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  upcomingLeaves: number;
}

interface LeaveStatsCardsProps {
  stats: LeaveStats;
}

export const LeaveStatsCards = ({ stats }: LeaveStatsCardsProps) => {
  const statsData = [
    {
      title: "Total Requests",
      value: stats.totalRequests,
      icon: FileText,
      bgColor: "bg-blue-100 dark:bg-blue-900",
      iconColor: "text-blue-600 dark:text-blue-300"
    },
    {
      title: "Pending",
      value: stats.pendingRequests,
      icon: Clock,
      bgColor: "bg-yellow-100 dark:bg-yellow-900",
      iconColor: "text-yellow-600 dark:text-yellow-300"
    },
    {
      title: "Approved",
      value: stats.approvedRequests,
      icon: TrendingUp,
      bgColor: "bg-green-100 dark:bg-green-900",
      iconColor: "text-green-600 dark:text-green-300"
    },
    {
      title: "Upcoming",
      value: stats.upcomingLeaves,
      icon: Calendar,
      bgColor: "bg-purple-100 dark:bg-purple-900",
      iconColor: "text-purple-600 dark:text-purple-300"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statsData.map((stat) => (
        <Card key={stat.title}>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className={`p-2 ${stat.bgColor} rounded-lg`}>
                <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stat.value}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
