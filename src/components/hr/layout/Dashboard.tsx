
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Users, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle,
  TrendingUp,
  Activity
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface DashboardProps {
  user: User;
}

export const Dashboard = ({ user }: DashboardProps) => {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-800 dark:to-indigo-800 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">{t('dashboard.title')}</h2>
        <p className="text-blue-100">{t('dashboard.welcome')}, {user.name}!</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-yellow-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.pending.leaves')}
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">3</div>
            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" />
              +2 {t('dashboard.from.last.week')}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.approved.leaves')}
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">12</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {t('dashboard.this.month')}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.team.members')}
            </CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">24</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {t('dashboard.active.employees')}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.leave.balance')}
            </CardTitle>
            <Calendar className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">18</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {t('dashboard.days.remaining')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>{t('dashboard.recent.activity')}</span>
          </CardTitle>
          <CardDescription>{t('dashboard.latest.updates')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {t('dashboard.leave.approved')}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Sarah Johnson's annual leave for next week
                </p>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                2 {t('dashboard.hours.ago')}
              </span>
            </div>
            <div className="flex items-center space-x-4 p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-500" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {t('dashboard.new.request')}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Mike Chen submitted sick leave request
                </p>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                4 {t('dashboard.hours.ago')}
              </span>
            </div>
            <div className="flex items-center space-x-4 p-3 bg-red-50 dark:bg-red-950 rounded-lg">
              <XCircle className="w-5 h-5 text-red-500" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {t('dashboard.leave.declined')}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Insufficient leave balance
                </p>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                1 {t('dashboard.day.ago')}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
