import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, AlertCircle, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export interface LeavePayrollData {
  unpaidLeaveDays: number;
  unpaidLeaveAmount: number;
  paidLeaveDays: number;
  paidLeaveAmount: number;
  netLeaveAdjustment: number; // Positive if more paid, negative if more unpaid
}

interface LeavePayrollManagerProps {
  employeeId: string;
  employeeName: string;
  basicSalary: number;
  payrollMonth: number;
  payrollYear: number;
  onChange: (data: LeavePayrollData) => void;
  initialData?: LeavePayrollData;
}

export const LeavePayrollManager = ({
  employeeId,
  employeeName,
  basicSalary,
  payrollMonth,
  payrollYear,
  onChange,
  initialData
}: LeavePayrollManagerProps) => {
  const dailyRate = basicSalary / 26;

  const [unpaidLeaveDays, setUnpaidLeaveDays] = useState(initialData?.unpaidLeaveDays || 0);
  const [paidLeaveDays, setPaidLeaveDays] = useState(initialData?.paidLeaveDays || 0);
  const [isLoadingLeaveData, setIsLoadingLeaveData] = useState(false);
  const [leaveDataSource, setLeaveDataSource] = useState<'auto' | 'manual'>('auto');

  // Fetch unpaid leave from leave management
  useEffect(() => {
    fetchUnpaidLeaveData();
  }, [employeeId, payrollMonth, payrollYear]);

  const fetchUnpaidLeaveData = async () => {
    setIsLoadingLeaveData(true);
    try {
      // Calculate date range for the payroll period
      const periodStart = new Date(payrollYear, payrollMonth - 1, 1);
      const periodEnd = new Date(payrollYear, payrollMonth, 0);

      console.log('📅 Fetching unpaid leave for:', {
        employee: employeeName,
        period: `${periodStart.toISOString().split('T')[0]} to ${periodEnd.toISOString().split('T')[0]}`
      });

      // Fetch approved leave requests for this employee in the period
      const { data: leaveRequests, error } = await supabase
        .from('leave_requests')
        .select(`
          *,
          leave_types!inner(name, category, default_days)
        `)
        .eq('employee_id', employeeId)
        .eq('status', 'approved')
        .gte('start_date', periodStart.toISOString().split('T')[0])
        .lte('end_date', periodEnd.toISOString().split('T')[0]);

      if (error) {
        console.error('Error fetching leave data:', error);
        setLeaveDataSource('manual');
        return;
      }

      console.log('📋 Leave requests found:', leaveRequests);

      // Count unpaid leave days
      let unpaidDays = 0;
      
      if (leaveRequests && leaveRequests.length > 0) {
        leaveRequests.forEach((request: any) => {
          // Check if it's unpaid leave (category 'personal' often means unpaid)
          // You can adjust this logic based on your leave types
          const leaveType = request.leave_types;
          const isUnpaid = leaveType?.name?.toLowerCase().includes('unpaid');
          
          if (isUnpaid) {
            // Calculate days for this request
            const start = new Date(request.start_date);
            const end = new Date(request.end_date);
            const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
            unpaidDays += days;
          }
        });

        console.log('📊 Unpaid leave days:', unpaidDays);
        setUnpaidLeaveDays(unpaidDays);
        setLeaveDataSource('auto');
        updateParent(unpaidDays, paidLeaveDays);
      }
    } catch (error) {
      console.error('Error in fetchUnpaidLeaveData:', error);
      setLeaveDataSource('manual');
    } finally {
      setIsLoadingLeaveData(false);
    }
  };

  const updateParent = (unpaidDays: number, paidDays: number) => {
    const unpaidAmount = unpaidDays * dailyRate;
    const paidAmount = paidDays * dailyRate;
    // Net adjustment: Paid leave adds (+), Unpaid leave deducts (-)
    const netLeaveAdjustment = paidAmount - unpaidAmount;

    onChange({
      unpaidLeaveDays: unpaidDays,
      unpaidLeaveAmount: unpaidAmount,
      paidLeaveDays: paidDays,
      paidLeaveAmount: paidAmount,
      netLeaveAdjustment: netLeaveAdjustment
    });
  };

  const handleUnpaidDaysChange = (value: string) => {
    const days = parseFloat(value) || 0;
    setUnpaidLeaveDays(days);
    updateParent(days, paidLeaveDays);
  };

  const handlePaidDaysChange = (value: string) => {
    const days = parseFloat(value) || 0;
    setPaidLeaveDays(days);
    updateParent(unpaidLeaveDays, days);
  };

  return (
    <div className="space-y-4">
      {/* Info Alert */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription className="text-xs">
          <div className="font-medium mb-1">Daily Rate: RM {dailyRate.toFixed(2)}</div>
          <div>Formula: Basic Salary ÷ 26 days = RM {basicSalary.toFixed(2)} ÷ 26 = RM {dailyRate.toFixed(2)}/day</div>
        </AlertDescription>
      </Alert>

      {/* Unpaid Leave Section */}
      <div className="space-y-2 p-3 border rounded-lg bg-red-50/50 dark:bg-red-950/20">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold flex items-center gap-2">
            <Calendar className="w-4 h-4 text-red-600" />
            Unpaid Leave
          </Label>
          {leaveDataSource === 'auto' && (
            <Badge variant="secondary" className="text-xs">Auto-fetched</Badge>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Label className="text-xs min-w-[80px]">Days</Label>
            <Input
              type="number"
              step="0.5"
              placeholder="0"
              value={unpaidLeaveDays || ''}
              onChange={(e) => handleUnpaidDaysChange(e.target.value)}
              className="h-8 text-sm flex-1"
              disabled={isLoadingLeaveData}
            />
          </div>

          <div className="flex items-center gap-2">
            <Label className="text-xs min-w-[80px]">Amount</Label>
            <div className="flex items-center gap-1 flex-1">
              <span className="text-xs text-muted-foreground">RM</span>
              <Input
                type="text"
                value={(unpaidLeaveDays * dailyRate).toFixed(2)}
                disabled
                className="h-8 text-sm bg-muted"
              />
            </div>
          </div>

          {leaveDataSource === 'auto' && unpaidLeaveDays > 0 && (
            <div className="text-xs text-muted-foreground flex items-start gap-1 pt-1">
              <AlertCircle className="w-3 h-3 mt-0.5" />
              <span>Auto-calculated from approved unpaid leave requests this month</span>
            </div>
          )}
        </div>

        {isLoadingLeaveData && (
          <div className="text-xs text-muted-foreground italic">Loading leave data...</div>
        )}
      </div>

      {/* Paid Leave Section */}
      <div className="space-y-2 p-3 border rounded-lg bg-green-50/50 dark:bg-green-950/20">
        <Label className="text-sm font-semibold flex items-center gap-2">
          <Calendar className="w-4 h-4 text-green-600" />
          Paid Leave (Adds to Salary)
        </Label>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Label className="text-xs min-w-[80px]">Days</Label>
            <Input
              type="number"
              step="0.5"
              placeholder="0"
              value={paidLeaveDays || ''}
              onChange={(e) => handlePaidDaysChange(e.target.value)}
              className="h-8 text-sm flex-1"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label className="text-xs min-w-[80px]">Amount</Label>
            <div className="flex items-center gap-1 flex-1">
              <span className="text-xs text-muted-foreground">RM</span>
              <Input
                type="text"
                value={(paidLeaveDays * dailyRate).toFixed(2)}
                disabled
                className="h-8 text-sm bg-muted"
              />
            </div>
          </div>

          <div className="text-xs text-muted-foreground flex items-start gap-1 pt-1">
            <Info className="w-3 h-3 mt-0.5" />
            <span>Paid leave adds to employee's salary for this period</span>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Paid Leave (Addition):</span>
            <span className="font-semibold text-green-600">+ RM {(paidLeaveDays * dailyRate).toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Unpaid Leave (Deduction):</span>
            <span className="font-semibold text-red-600">- RM {(unpaidLeaveDays * dailyRate).toFixed(2)}</span>
          </div>
          <div className="h-px bg-border my-2"></div>
          <div className="flex items-center justify-between font-bold">
            <span>Net Leave Adjustment:</span>
            <span className={`${(paidLeaveDays * dailyRate - unpaidLeaveDays * dailyRate) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {(paidLeaveDays * dailyRate - unpaidLeaveDays * dailyRate) >= 0 ? '+' : ''} 
              RM {(paidLeaveDays * dailyRate - unpaidLeaveDays * dailyRate).toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

