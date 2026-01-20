import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, X, Users, Clock } from 'lucide-react';
import { useCompanyData } from '@/hooks/useCompanyData';
import { supabase } from '@/integrations/supabase/client';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay, addMonths, subMonths, parseISO } from 'date-fns';

interface LeaveCalendarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LeaveOnDay {
  id: string;
  employeeName: string;
  leaveType: string;
  status: 'pending' | 'approved' | 'rejected';
  startDate: string;
  endDate: string;
}

interface Holiday {
  id: string;
  name: string;
  date: string;
  type: 'public' | 'company';
}

export const LeaveCalendar = ({ isOpen, onClose }: LeaveCalendarProps) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [leaves, setLeaves] = useState<LeaveOnDay[]>([]);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const { currentCompany } = useCompanyData();

  useEffect(() => {
    if (isOpen && currentCompany) {
      fetchCalendarData();
    }
  }, [isOpen, currentMonth, currentCompany]);

  const fetchCalendarData = async () => {
    if (!currentCompany) return;
    
    setLoading(true);
    try {
      const monthStart = startOfMonth(currentMonth);
      const monthEnd = endOfMonth(currentMonth);

      // Fetch leave requests for the month
      const { data: leaveRequests } = await supabase
        .from('leave_requests')
        .select(`
          *,
          profiles:employee_id (
            first_name,
            last_name
          )
        `)
        .eq('company_id', currentCompany.id)
        .gte('start_date', monthStart.toISOString())
        .lte('end_date', monthEnd.toISOString());

      const leavesData: LeaveOnDay[] = (leaveRequests || []).map(req => ({
        id: req.id,
        employeeName: req.profiles 
          ? `${req.profiles.first_name} ${req.profiles.last_name}` 
          : 'Unknown Employee',
        leaveType: req.leave_type || 'Leave',
        status: req.status as any,
        startDate: req.start_date,
        endDate: req.end_date,
      }));

      setLeaves(leavesData);

      // Fetch real company holidays from database
      const { data: holidaysData } = await supabase
        .from('public_holidays')
        .select('*')
        .eq('company_id', currentCompany.id)
        .gte('date', monthStart.toISOString().split('T')[0])
        .lte('date', monthEnd.toISOString().split('T')[0]);

      const fetchedHolidays: Holiday[] = (holidaysData || []).map(h => ({
        id: h.id,
        name: h.name,
        date: h.date,
        type: h.holiday_type as 'public' | 'company',
      }));

      setHolidays(fetchedHolidays);

    } catch (error) {
      console.error('Error fetching calendar data:', error);
    } finally {
      setLoading(false);
    }
  };

  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const getLeavesOnDay = (day: Date) => {
    return leaves.filter(leave => {
      const start = parseISO(leave.startDate);
      const end = parseISO(leave.endDate);
      return day >= start && day <= end;
    });
  };

  const getHolidayOnDay = (day: Date) => {
    return holidays.find(h => isSameDay(parseISO(h.date), day));
  };

  const getDayStatus = (day: Date) => {
    const holiday = getHolidayOnDay(day);
    const leavesOnDay = getLeavesOnDay(day);
    const approvedLeaves = leavesOnDay.filter(l => l.status === 'approved');
    const pendingLeaves = leavesOnDay.filter(l => l.status === 'pending');

    return {
      isHoliday: !!holiday,
      holiday,
      approvedCount: approvedLeaves.length,
      pendingCount: pendingLeaves.length,
      allLeaves: leavesOnDay,
    };
  };

  const goToPreviousMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const goToNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const goToToday = () => setCurrentMonth(new Date());

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <CalendarIcon className="w-5 h-5" />
            <span>Leave Calendar - {format(currentMonth, 'MMMM yyyy')}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Calendar Controls */}
          <div className="flex justify-between items-center">
            <Button variant="outline" size="sm" onClick={goToPreviousMonth}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </Button>
            <Button variant="outline" size="sm" onClick={goToToday}>
              Today
            </Button>
            <Button variant="outline" size="sm" onClick={goToNextMonth}>
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-100 border border-red-300 rounded"></div>
              <span>Public Holiday</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
              <span>Approved Leave</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded"></div>
              <span>Pending Leave</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded"></div>
              <span>Today</span>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="border rounded-lg overflow-hidden">
            {/* Day Headers */}
            <div className="grid grid-cols-7 bg-gray-50 dark:bg-gray-800">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="p-2 text-center text-sm font-semibold text-gray-600 dark:text-gray-400 border-b">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7">
              {/* Empty cells for days before month starts */}
              {Array.from({ length: startOfMonth(currentMonth).getDay() }).map((_, i) => (
                <div key={`empty-${i}`} className="p-2 min-h-[100px] border-b border-r bg-gray-50/50"></div>
              ))}

              {/* Actual days */}
              {daysInMonth.map(day => {
                const dayStatus = getDayStatus(day);
                const isCurrentDay = isToday(day);
                const isWeekend = day.getDay() === 0 || day.getDay() === 6;

                let bgClass = 'bg-white dark:bg-gray-900';
                if (isCurrentDay) bgClass = 'bg-blue-50 dark:bg-blue-900/20';
                if (dayStatus.isHoliday) bgClass = 'bg-red-50 dark:bg-red-900/20';
                if (dayStatus.approvedCount > 0 && !dayStatus.isHoliday) bgClass = 'bg-green-50 dark:bg-green-900/20';
                if (dayStatus.pendingCount > 0 && !dayStatus.approvedCount && !dayStatus.isHoliday) bgClass = 'bg-yellow-50 dark:bg-yellow-900/20';
                if (isWeekend && !dayStatus.isHoliday) bgClass = 'bg-gray-50 dark:bg-gray-800';

                return (
                  <div
                    key={day.toISOString()}
                    className={`p-2 min-h-[100px] border-b border-r ${bgClass} hover:bg-opacity-70 cursor-pointer transition-colors`}
                    onClick={() => setSelectedDay(day)}
                  >
                    <div className="flex flex-col h-full">
                      {/* Day Number */}
                      <div className="flex justify-between items-start mb-1">
                        <span className={`text-sm font-medium ${isCurrentDay ? 'text-blue-600 dark:text-blue-400 font-bold' : 'text-gray-700 dark:text-gray-300'}`}>
                          {format(day, 'd')}
                        </span>
                        {isCurrentDay && (
                          <Badge variant="default" className="text-xs px-1 py-0">Today</Badge>
                        )}
                      </div>

                      {/* Holiday */}
                      {dayStatus.holiday && (
                        <div className="text-xs text-red-700 dark:text-red-400 font-medium mb-1 truncate">
                          🎉 {dayStatus.holiday.name}
                        </div>
                      )}

                      {/* Leave Indicators */}
                      <div className="space-y-1 flex-1">
                        {dayStatus.approvedCount > 0 && (
                          <div className="text-xs bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200 px-1 py-0.5 rounded flex items-center space-x-1">
                            <Users className="w-3 h-3" />
                            <span>{dayStatus.approvedCount} on leave</span>
                          </div>
                        )}
                        {dayStatus.pendingCount > 0 && (
                          <div className="text-xs bg-yellow-200 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-200 px-1 py-0.5 rounded flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>{dayStatus.pendingCount} pending</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Day Details */}
          {selectedDay && (
            <Card className="border-blue-200 dark:border-blue-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center justify-between">
                  <span>{format(selectedDay, 'EEEE, MMMM d, yyyy')}</span>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedDay(null)}>
                    <X className="w-4 h-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {(() => {
                  const dayStatus = getDayStatus(selectedDay);
                  
                  if (dayStatus.isHoliday) {
                    return (
                      <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                        <p className="font-medium text-red-800 dark:text-red-200">
                          🎉 {dayStatus.holiday?.name}
                        </p>
                        <p className="text-sm text-red-600 dark:text-red-400">
                          {dayStatus.holiday?.type === 'public' ? 'Public Holiday' : 'Company Holiday'}
                        </p>
                      </div>
                    );
                  }

                  if (dayStatus.allLeaves.length === 0) {
                    return (
                      <p className="text-gray-500 text-center py-4">
                        No leave requests for this day
                      </p>
                    );
                  }

                  return (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        People on leave:
                      </p>
                      {dayStatus.allLeaves.map(leave => (
                        <div 
                          key={leave.id} 
                          className={`p-3 rounded-lg border ${
                            leave.status === 'approved' 
                              ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                              : leave.status === 'pending'
                              ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                              : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-gray-900 dark:text-gray-100">
                                {leave.employeeName}
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {leave.leaveType}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                                {format(parseISO(leave.startDate), 'MMM d')} - {format(parseISO(leave.endDate), 'MMM d')}
                              </p>
                            </div>
                            <Badge 
                              variant={leave.status === 'approved' ? 'default' : 'secondary'}
                              className={
                                leave.status === 'approved' 
                                  ? 'bg-green-600' 
                                  : leave.status === 'pending'
                                  ? 'bg-yellow-600'
                                  : 'bg-gray-600'
                              }
                            >
                              {leave.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          )}

          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600">{holidays.length}</p>
                  <p className="text-sm text-gray-600">Holidays this month</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {leaves.filter(l => l.status === 'approved').length}
                  </p>
                  <p className="text-sm text-gray-600">Approved leaves</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-yellow-600">
                    {leaves.filter(l => l.status === 'pending').length}
                  </p>
                  <p className="text-sm text-gray-600">Pending requests</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

