
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Calculator, 
  DollarSign, 
  Users, 
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  FileText,
  Inbox
} from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell } from "recharts";
import { AdditionalIncomeDemo } from "./AdditionalIncomeDemo";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface PayrollDashboardProps {
  user: User;
}

const NoDataState = ({ title, description, icon: Icon }: { title: string; description: string; icon: any }) => (
  <div className="flex flex-col items-center justify-center h-64 text-center">
    <Icon className="w-12 h-12 text-gray-400 mb-4" />
    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">{title}</h3>
    <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
  </div>
);

const CircularMetric = ({ value, total, label, color, prefix = "" }: { 
  value: number; 
  total: number; 
  label: string; 
  color: string; 
  prefix?: string;
}) => {
  const percentage = (value / total) * 100;
  const circumference = 2 * Math.PI * 40;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="40"
            stroke="currentColor"
            strokeWidth="6"
            fill="transparent"
            className="text-gray-200 dark:text-gray-700"
          />
          <circle
            cx="50"
            cy="50"
            r="40"
            stroke={color}
            strokeWidth="6"
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-300 ease-in-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
            {prefix}{value.toLocaleString()}
          </span>
        </div>
      </div>
      <p className="text-xs text-center mt-2 text-gray-600 dark:text-gray-400">{label}</p>
    </div>
  );
};

export const PayrollDashboard = ({ user }: PayrollDashboardProps) => {
  const canManagePayroll = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';

  // Real data state
  const [payrollStats, setPayrollStats] = useState({
    totalSalary: 0,
    processedPayrolls: 0,
    pendingPayrolls: 0,
    totalEmployees: 0,
    averageSalary: 0
  });
  const [salaryDistribution, setSalaryDistribution] = useState([]);
  const [departmentPayroll, setDepartmentPayroll] = useState([]);
  const [recentPayrolls, setRecentPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayrollData = async () => {
      try {
        setLoading(true);
        
        // Fetch employees for basic stats
        const { data: employees, error: employeesError } = await supabase
          .from('employees')
          .select('*');

        if (employeesError) {
          console.error('Error fetching employees:', employeesError);
        }

        // For now, set basic stats from employees
        const totalEmployees = employees?.length || 0;
        
        setPayrollStats({
          totalSalary: 0, // Will be calculated from payroll data
          processedPayrolls: 0, // Will be calculated from payroll runs
          pendingPayrolls: 0,
          totalEmployees,
          averageSalary: 0
        });

        // Empty arrays for now - will be populated when payroll data is available
        setSalaryDistribution([]);
        setDepartmentPayroll([]);
        setRecentPayrolls([]);

      } catch (error) {
        console.error('Error fetching payroll dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPayrollData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="p-4 animate-pulse">
              <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto"></div>
            </Card>
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Circular Metrics Overview */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="p-4">
          <CircularMetric 
            value={payrollStats.totalSalary} 
            total={1000000} 
            label="Total Monthly Payroll" 
            color="#3b82f6"
            prefix="RM "
          />
        </Card>
        <Card className="p-4">
          <CircularMetric 
            value={payrollStats.processedPayrolls} 
            total={payrollStats.totalEmployees} 
            label="Processed Payrolls" 
            color="#22c55e"
          />
        </Card>
        <Card className="p-4">
          <CircularMetric 
            value={payrollStats.pendingPayrolls} 
            total={payrollStats.totalEmployees} 
            label="Pending Payrolls" 
            color="#eab308"
          />
        </Card>
        <Card className="p-4">
          <CircularMetric 
            value={payrollStats.totalEmployees} 
            total={100} 
            label="Total Employees" 
            color="#8b5cf6"
          />
        </Card>
        <Card className="p-4">
          <CircularMetric 
            value={payrollStats.averageSalary} 
            total={25000} 
            label="Average Salary" 
            color="#06b6d4"
            prefix="RM "
          />
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Salary Distribution Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <DollarSign className="w-5 h-5 text-green-600" />
              <span>Salary Distribution</span>
            </CardTitle>
            <CardDescription>Employee count by salary range</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                "Below 10k": { label: "Below 10k", color: "#ef4444" },
                "10k - 20k": { label: "10k - 20k", color: "#f59e0b" },
                "20k - 30k": { label: "20k - 30k", color: "#22c55e" },
                "Above 30k": { label: "Above 30k", color: "#3b82f6" }
              }}
              className="h-80 w-full"
            >
              <PieChart>
                <Pie
                  data={salaryDistribution}
                  cx="50%"
                  cy="45%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  nameKey="name"
                >
                  {salaryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Department Payroll Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calculator className="w-5 h-5 text-purple-600" />
              <span>Department Payroll</span>
            </CardTitle>
            <CardDescription>Monthly payroll by department</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                "Engineering": { label: "Engineering", color: "#8b5cf6" },
                "Sales": { label: "Sales", color: "#06b6d4" },
                "Marketing": { label: "Marketing", color: "#f59e0b" },
                "HR": { label: "HR", color: "#ef4444" },
                "Finance": { label: "Finance", color: "#22c55e" }
              }}
              className="h-80 w-full"
            >
              <PieChart>
                <Pie
                  data={departmentPayroll}
                  cx="50%"
                  cy="45%"
                  outerRadius={90}
                  dataKey="value"
                  nameKey="name"
                >
                  {departmentPayroll.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip 
                  content={<ChartTooltipContent 
                    formatter={(value) => [`RM ${value.toLocaleString()}`, 'Amount']}
                  />} 
                />
                <ChartLegend content={<ChartLegendContent />} />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Payroll Transactions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <span>Recent Payroll Transactions</span>
            </CardTitle>
            <CardDescription>Latest payroll processing activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentPayrolls.map((payroll) => (
                <div key={payroll.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      payroll.status === 'processed' ? 'bg-green-500' : 'bg-yellow-500'
                    }`} />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {payroll.employee}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {payroll.date}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                      RM {payroll.amount.toLocaleString()}
                    </p>
                    <Badge variant={payroll.status === 'processed' ? 'default' : 'secondary'}>
                      {payroll.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
            {canManagePayroll && (
              <Button variant="outline" className="w-full mt-4">
                View All Transactions
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Payroll Status Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-indigo-600" />
              <span>Payroll Status Summary</span>
            </CardTitle>
            <CardDescription>Current month processing status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="text-center p-6 bg-green-50 dark:bg-green-950 rounded-lg">
                <div className="relative w-20 h-20 mx-auto mb-4">
                  <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="35" stroke="#dcfce7" strokeWidth="6" fill="transparent" />
                    <circle 
                      cx="40" 
                      cy="40" 
                      r="35" 
                      stroke="#22c55e" 
                      strokeWidth="6" 
                      fill="transparent"
                      strokeDasharray={220}
                      strokeDashoffset={44}
                      strokeLinecap="round"
                      className="transition-all duration-300 ease-in-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-lg font-bold text-green-700 dark:text-green-300">
                      {Math.round((payrollStats.processedPayrolls / payrollStats.totalEmployees) * 100)}%
                    </span>
                  </div>
                </div>
                <div className="text-sm text-green-600 dark:text-green-400 font-medium">
                  Payrolls Processed
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  {payrollStats.processedPayrolls} of {payrollStats.totalEmployees} employees
                </div>
              </div>

              {canManagePayroll && (
                <div className="space-y-3">
                  <Button className="w-full">
                    <Calculator className="w-4 h-4 mr-2" />
                    Process Pending Payrolls
                  </Button>
                  <Button variant="outline" className="w-full">
                    <FileText className="w-4 h-4 mr-2" />
                    Generate Payroll Report
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Income Management Demo */}
      <Card className="col-span-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Additional Income Management
          </CardTitle>
          <CardDescription>
            New system for managing bonus, commission, director's fees, and other additional income types with automatic MTD integration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AdditionalIncomeDemo />
        </CardContent>
      </Card>
    </div>
  );
};
