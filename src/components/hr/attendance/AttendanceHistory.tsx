import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, TrendingUp, AlertCircle, Coffee, MapPin } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format, parseISO, differenceInMinutes } from 'date-fns';

interface AttendanceHistoryProps {
  userId: string;
  companyId: string;
}

interface AttendanceRecord {
  id: string;
  clock_in_time: string;
  clock_out_time: string | null;
  break_start_time: string | null;
  break_end_time: string | null;
  activity_type: string;
  location_address: string | null;
  notes: string | null;
}

interface PerformanceMetrics {
  totalDays: number;
  onTimeDays: number;
  lateDays: number;
  avgCheckInTime: string;
  totalHours: number;
  avgHoursPerDay: number;
}

export const AttendanceHistory = ({ userId, companyId }: AttendanceHistoryProps) => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    totalDays: 0,
    onTimeDays: 0,
    lateDays: 0,
    avgCheckInTime: '00:00',
    totalHours: 0,
    avgHoursPerDay: 0,
  });
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'week' | 'month' | 'all'>('month');

  useEffect(() => {
    fetchAttendanceHistory();
  }, [userId, companyId, period]);

  const fetchAttendanceHistory = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('attendance_records')
        .select('*')
        .eq('user_id', userId)
        .eq('company_id', companyId)
        .order('clock_in_time', { ascending: false });

      // Apply period filter
      if (period === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        query = query.gte('clock_in_time', weekAgo.toISOString());
      } else if (period === 'month') {
        const monthAgo = new Date();
        monthAgo.setDate(monthAgo.getDate() - 30);
        query = query.gte('clock_in_time', monthAgo.toISOString());
      }

      const { data, error } = await query.limit(50);

      if (error) {
        console.error('Error fetching attendance history:', error);
        return;
      }

      setRecords(data || []);
      calculateMetrics(data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMetrics = (records: AttendanceRecord[]) => {
    if (records.length === 0) {
      setMetrics({
        totalDays: 0,
        onTimeDays: 0,
        lateDays: 0,
        avgCheckInTime: '00:00',
        totalHours: 0,
        avgHoursPerDay: 0,
      });
      return;
    }

    let onTime = 0;
    let late = 0;
    let totalMinutes = 0;
    let totalHours = 0;
    const targetCheckInTime = 9 * 60; // 9:00 AM in minutes

    records.forEach((record) => {
      const checkIn = parseISO(record.clock_in_time);
      const checkInMinutes = checkIn.getHours() * 60 + checkIn.getMinutes();
      totalMinutes += checkInMinutes;

      if (checkInMinutes <= targetCheckInTime + 15) {
        onTime++;
      } else {
        late++;
      }

      if (record.clock_out_time) {
        const clockOut = parseISO(record.clock_out_time);
        const hoursWorked = differenceInMinutes(clockOut, checkIn) / 60;
        totalHours += hoursWorked;
      }
    });

    const avgMinutes = Math.floor(totalMinutes / records.length);
    const avgHours = Math.floor(avgMinutes / 60);
    const avgMins = avgMinutes % 60;

    setMetrics({
      totalDays: records.length,
      onTimeDays: onTime,
      lateDays: late,
      avgCheckInTime: `${avgHours.toString().padStart(2, '0')}:${avgMins.toString().padStart(2, '0')}`,
      totalHours: Math.round(totalHours * 10) / 10,
      avgHoursPerDay: Math.round((totalHours / records.length) * 10) / 10 || 0,
    });
  };

  const calculateDuration = (clockIn: string, clockOut: string | null) => {
    if (!clockOut) return 'In Progress';
    const diff = differenceInMinutes(parseISO(clockOut), parseISO(clockIn));
    const hours = Math.floor(diff / 60);
    const mins = diff % 60;
    return `${hours}h ${mins}m`;
  };

  const isLate = (clockInTime: string) => {
    const checkIn = parseISO(clockInTime);
    const checkInMinutes = checkIn.getHours() * 60 + checkIn.getMinutes();
    const targetCheckInTime = 9 * 60 + 15; // 9:15 AM in minutes (15 min grace period)
    return checkInMinutes > targetCheckInTime;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="history" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="performance">Performance Metrics</TabsTrigger>
        </TabsList>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-4">
            {/* Period Filter */}
            <div className="flex space-x-2">
              <Button
                variant={period === 'week' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPeriod('week')}
              >
                Last Week
              </Button>
              <Button
                variant={period === 'month' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPeriod('month')}
              >
                Last Month
              </Button>
              <Button
                variant={period === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPeriod('all')}
              >
                All Time
              </Button>
            </div>

            {/* Records List */}
            <div className="space-y-3">
              {records.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No attendance records found</p>
                </div>
              ) : (
                records.map((record) => (
                  <div
                    key={record.id}
                    className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="font-medium">
                            {format(parseISO(record.clock_in_time), 'EEEE, MMMM d, yyyy')}
                          </span>
                          {isLate(record.clock_in_time) && (
                            <Badge variant="destructive" className="text-xs">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              Late
                            </Badge>
                          )}
                          {!record.clock_out_time && (
                            <Badge variant="default" className="text-xs bg-green-600">
                              Active
                            </Badge>
                          )}
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">Clock In</span>
                            <p className="font-medium">
                              {format(parseISO(record.clock_in_time), 'h:mm a')}
                            </p>
                          </div>

                          <div>
                            <span className="text-gray-500 dark:text-gray-400">Clock Out</span>
                            <p className="font-medium">
                              {record.clock_out_time
                                ? format(parseISO(record.clock_out_time), 'h:mm a')
                                : 'In Progress'}
                            </p>
                          </div>

                          <div>
                            <span className="text-gray-500 dark:text-gray-400">Duration</span>
                            <p className="font-medium">
                              {calculateDuration(record.clock_in_time, record.clock_out_time)}
                            </p>
                          </div>

                          <div>
                            <span className="text-gray-500 dark:text-gray-400">Activity</span>
                            <p className="font-medium">{record.activity_type}</p>
                          </div>
                        </div>

                        {(record.break_start_time || record.location_address || record.notes) && (
                          <div className="mt-3 pt-3 border-t space-y-1 text-sm">
                            {record.break_start_time && (
                              <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                                <Coffee className="w-4 h-4" />
                                <span>
                                  Break: {format(parseISO(record.break_start_time), 'h:mm a')}
                                  {record.break_end_time &&
                                    ` - ${format(parseISO(record.break_end_time), 'h:mm a')}`}
                                </span>
                              </div>
                            )}
                            {record.location_address && (
                              <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                                <MapPin className="w-4 h-4" />
                                <span>{record.location_address}</span>
                              </div>
                            )}
                            {record.notes && (
                              <div className="text-gray-600 dark:text-gray-400 italic">
                                Note: {record.notes}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {/* Total Days */}
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <Calendar className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                    <p className="text-2xl font-bold">{metrics.totalDays}</p>
                    <p className="text-sm text-gray-600">Total Days</p>
                  </div>
                </CardContent>
              </Card>

              {/* On Time */}
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-600" />
                    <p className="text-2xl font-bold">{metrics.onTimeDays}</p>
                    <p className="text-sm text-gray-600">On Time</p>
                    <p className="text-xs text-gray-500">
                      ({metrics.totalDays > 0 ? Math.round((metrics.onTimeDays / metrics.totalDays) * 100) : 0}%)
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Late */}
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 text-red-600" />
                    <p className="text-2xl font-bold">{metrics.lateDays}</p>
                    <p className="text-sm text-gray-600">Late</p>
                    <p className="text-xs text-gray-500">
                      ({metrics.totalDays > 0 ? Math.round((metrics.lateDays / metrics.totalDays) * 100) : 0}%)
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Avg Check-in Time */}
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <Clock className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                    <p className="text-2xl font-bold">{metrics.avgCheckInTime}</p>
                    <p className="text-sm text-gray-600">Avg Check-in</p>
                  </div>
                </CardContent>
              </Card>

              {/* Total Hours */}
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <Clock className="w-8 h-8 mx-auto mb-2 text-orange-600" />
                    <p className="text-2xl font-bold">{metrics.totalHours}h</p>
                    <p className="text-sm text-gray-600">Total Hours</p>
                  </div>
                </CardContent>
              </Card>

              {/* Avg Hours/Day */}
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <TrendingUp className="w-8 h-8 mx-auto mb-2 text-teal-600" />
                    <p className="text-2xl font-bold">{metrics.avgHoursPerDay}h</p>
                    <p className="text-sm text-gray-600">Avg Hours/Day</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Performance Summary */}
            <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-2">Performance Summary</h3>
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="font-medium">Punctuality Rate:</span>{' '}
                    <span className={metrics.totalDays > 0 && (metrics.onTimeDays / metrics.totalDays) >= 0.9 ? 'text-green-600 font-bold' : 'text-orange-600'}>
                      {metrics.totalDays > 0 ? Math.round((metrics.onTimeDays / metrics.totalDays) * 100) : 0}%
                    </span>
                    {' '}
                    {metrics.totalDays > 0 && (metrics.onTimeDays / metrics.totalDays) >= 0.9 && '✨ Excellent!'}
                  </p>
                  <p>
                    <span className="font-medium">Average Work Duration:</span>{' '}
                    {metrics.avgHoursPerDay} hours per day
                  </p>
                  <p>
                    <span className="font-medium">Attendance Period:</span>{' '}
                    {period === 'week' ? 'Last 7 days' : period === 'month' ? 'Last 30 days' : 'All time'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
    </div>
  );
};

