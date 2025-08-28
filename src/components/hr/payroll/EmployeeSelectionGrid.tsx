
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Users, Search, Filter, CheckSquare } from "lucide-react";

interface Employee {
  id: string;
  employee_id: string;
  full_name: string;
  department: string;
  job_title: string;
  basic_salary: number;
  employment_type: string;
  email: string;
}

interface EmployeeSelectionGridProps {
  companyId: string;
  selectedEmployees: string[];
  onSelectionChange: (employeeIds: string[]) => void;
  onEmployeesLoaded: (employees: Employee[]) => void;
}

export const EmployeeSelectionGrid = ({ 
  companyId, 
  selectedEmployees, 
  onSelectionChange, 
  onEmployeesLoaded 
}: EmployeeSelectionGridProps) => {
  const { toast } = useToast();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchEmployees = async () => {
    try {
      console.log('🔍 Fetching employees for company:', companyId);
      
      // First check if we have a valid user session
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('❌ Authentication error:', authError);
        throw new Error('User not authenticated. Please sign in again.');
      }
      
      console.log('✅ User authenticated:', user.id);
      
      // Test basic database connection
      const { data: testData, error: testError } = await supabase
        .from('employees')
        .select('count')
        .limit(1);
        
      if (testError) {
        console.error('❌ Database connection test failed:', testError);
        throw new Error(`Database connection failed: ${testError.message}`);
      }
      
      console.log('✅ Database connection test passed');
      
      // Now fetch employees
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('company_id', companyId)
        .order('full_name');

      if (error) {
        console.error('❌ Error fetching employees:', error);
        throw error;
      }

      console.log('✅ Employees fetched successfully:', data?.length || 0, 'employees');
      setEmployees(data || []);
      setFilteredEmployees(data || []);
      onEmployeesLoaded(data || []);
    } catch (error) {
      console.error('❌ Error in fetchEmployees:', error);
      toast({
        title: "Database Connection Error",
        description: error instanceof Error ? error.message : "Failed to load employees. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [companyId]);

  useEffect(() => {
    let filtered = employees;

    if (searchTerm) {
      filtered = filtered.filter(emp => 
        emp.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (departmentFilter) {
      filtered = filtered.filter(emp => emp.department === departmentFilter);
    }

    setFilteredEmployees(filtered);
  }, [employees, searchTerm, departmentFilter]);

  const departments = [...new Set(employees.map(emp => emp.department))];

  const handleEmployeeToggle = (employeeId: string) => {
    const newSelection = selectedEmployees.includes(employeeId)
      ? selectedEmployees.filter(id => id !== employeeId)
      : [...selectedEmployees, employeeId];
    onSelectionChange(newSelection);
  };

  const handleSelectAll = () => {
    if (selectedEmployees.length === filteredEmployees.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(filteredEmployees.map(emp => emp.id));
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">Loading employees...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-blue-600" />
            <span>Select Employees</span>
            <Badge variant="secondary">
              {selectedEmployees.length} of {filteredEmployees.length} selected
            </Badge>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleSelectAll}
          >
            <CheckSquare className="w-4 h-4 mr-2" />
            {selectedEmployees.length === filteredEmployees.length ? 'Deselect All' : 'Select All'}
          </Button>
        </CardTitle>
        <CardDescription>
          Choose employees to include in this payroll run
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="w-full sm:w-48">
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Employee Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEmployees.map(employee => (
            <div
              key={employee.id}
              className={`p-4 border rounded-lg cursor-pointer transition-all ${
                selectedEmployees.includes(employee.id)
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => handleEmployeeToggle(employee.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={selectedEmployees.includes(employee.id)}
                      onChange={() => handleEmployeeToggle(employee.id)}
                    />
                    <div>
                      <h4 className="font-medium text-gray-900">{employee.full_name}</h4>
                      <p className="text-sm text-gray-600">{employee.employee_id}</p>
                    </div>
                  </div>
                  <div className="mt-2 space-y-1">
                    <p className="text-sm text-gray-600">{employee.job_title}</p>
                    <p className="text-sm text-gray-500">{employee.department}</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">
                        {employee.employment_type}
                      </Badge>
                      <span className="text-sm font-medium text-green-600">
                        RM {employee.basic_salary?.toLocaleString() || '0'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredEmployees.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No employees found matching your criteria.
          </div>
        )}
      </CardContent>
    </Card>
  );
};
