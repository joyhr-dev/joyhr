
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Search, Filter, Users, Building, Calendar, UserCheck, AlertCircle, Plus } from "lucide-react";
import type { Employee } from "@/hooks/useEmployeeData";
import { EmployeeDetailsModal } from "./EmployeeDetailsModal";

interface PeopleTableProps {
  employees: Employee[];
  onEmployeeUpdated: () => void;
  onAddEmployee?: () => void;
}

export const PeopleTable = ({ employees, onEmployeeUpdated, onAddEmployee }: PeopleTableProps) => {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const getEmployeeStatus = (employee: Employee) => {
    const startDate = new Date(employee.start_date);
    const today = new Date();
    const probationPeriod = employee.probation_period || 3;
    const probationEndDate = new Date(startDate);
    probationEndDate.setMonth(startDate.getMonth() + probationPeriod);

    if (startDate > today) {
      return 'pending';
    } else if (today <= probationEndDate) {
      return 'probation';
    } else {
      return 'active';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'probation':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'pending':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <UserCheck className="w-3 h-3" />;
      case 'probation':
        return <AlertCircle className="w-3 h-3" />;
      case 'pending':
        return <Calendar className="w-3 h-3" />;
      default:
        return null;
    }
  };

  const handleViewEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedEmployee(null);
  };

  // Get unique departments for filter
  const departments = [...new Set(employees.map(emp => emp.department))];
  
  // Get unique statuses for filter
  const statuses = [...new Set(employees.map(emp => getEmployeeStatus(emp)))];

  // Filter employees based on search, department, and status
  const filteredEmployees = employees.filter(employee => {
    const status = getEmployeeStatus(employee);
    const matchesSearch = employee.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.job_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (employee.employee_id && employee.employee_id.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (employee.email && employee.email.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesDepartment = departmentFilter === "all" || employee.department === departmentFilter;
    const matchesStatus = statusFilter === "all" || status === statusFilter;
    
    return matchesSearch && matchesDepartment && matchesStatus;
  });

  // Calculate stats for the current filtered view
  const stats = {
    total: filteredEmployees.length,
    active: filteredEmployees.filter(emp => getEmployeeStatus(emp) === 'active').length,
    probation: filteredEmployees.filter(emp => getEmployeeStatus(emp) === 'probation').length,
    departments: new Set(filteredEmployees.map(emp => emp.department)).size
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Team Directory</h2>
          <p className="text-gray-600 mt-1">Manage your team members and their information</p>
        </div>
        <Button onClick={onAddEmployee} className="bg-blue-600 hover:bg-blue-700 text-white px-6">
          <Plus className="w-4 h-4 mr-2" />
          Add Employee
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                <p className="text-sm text-gray-600">Total Employees</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <UserCheck className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
                <p className="text-sm text-gray-600">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <AlertCircle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.probation}</p>
                <p className="text-sm text-gray-600">On Probation</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Building className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.departments}</p>
                <p className="text-sm text-gray-600">Departments</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter Section */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">Find Employees</CardTitle>
          <CardDescription>Search and filter your team members</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search by name, position, department, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11"
              />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                  <SelectTrigger className="w-48 h-11">
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departments.map(dept => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40 h-11">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {statuses.map(status => (
                    <SelectItem key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {(searchTerm || departmentFilter !== "all" || statusFilter !== "all") && (
            <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t">
              <span className="text-sm text-gray-600">Active filters:</span>
              {searchTerm && (
                <Badge variant="secondary" className="px-2 py-1">
                  Search: "{searchTerm}"
                  <button 
                    onClick={() => setSearchTerm("")}
                    className="ml-2 text-gray-500 hover:text-gray-700"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {departmentFilter !== "all" && (
                <Badge variant="secondary" className="px-2 py-1">
                  Department: {departmentFilter}
                  <button 
                    onClick={() => setDepartmentFilter("all")}
                    className="ml-2 text-gray-500 hover:text-gray-700"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {statusFilter !== "all" && (
                <Badge variant="secondary" className="px-2 py-1">
                  Status: {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
                  <button 
                    onClick={() => setStatusFilter("all")}
                    className="ml-2 text-gray-500 hover:text-gray-700"
                  >
                    ×
                  </button>
                </Badge>
              )}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setSearchTerm("");
                  setDepartmentFilter("all");
                  setStatusFilter("all");
                }}
                className="text-xs"
              >
                Clear all
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-600">
          Showing <span className="font-medium">{filteredEmployees.length}</span> of <span className="font-medium">{employees.length}</span> employees
        </p>
      </div>

      {/* Employee Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 hover:bg-gray-50">
                  <TableHead className="font-semibold text-gray-900">Employee</TableHead>
                  <TableHead className="font-semibold text-gray-900">ID</TableHead>
                  <TableHead className="font-semibold text-gray-900">Position</TableHead>
                  <TableHead className="font-semibold text-gray-900">Department</TableHead>
                  <TableHead className="font-semibold text-gray-900">Start Date</TableHead>
                  <TableHead className="font-semibold text-gray-900">Status</TableHead>
                  <TableHead className="font-semibold text-gray-900 text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEmployees.map((employee) => {
                  const status = getEmployeeStatus(employee);
                  return (
                    <TableRow 
                      key={employee.id} 
                      className="hover:bg-blue-50/50 transition-colors cursor-pointer"
                      onClick={() => handleViewEmployee(employee)}
                    >
                      <TableCell className="py-4">
                        <div className="flex items-center space-x-4">
                          <Avatar className="w-10 h-10 border-2 border-gray-100">
                            <AvatarImage src="" />
                            <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white font-semibold">
                              {employee.full_name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-gray-900 truncate">{employee.full_name}</p>
                            <p className="text-sm text-gray-500 truncate">{employee.email || 'No email'}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                          {employee.employee_id || '-'}
                        </span>
                      </TableCell>
                      <TableCell className="py-4">
                        <div>
                          <p className="font-medium text-gray-900">{employee.job_title}</p>
                          <p className="text-sm text-gray-500">{employee.employment_type || 'Permanent'}</p>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                          {employee.department}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-sm">
                            {new Date(employee.start_date).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge className={`${getStatusColor(status)} border flex items-center space-x-1 w-fit`}>
                          {getStatusIcon(status)}
                          <span className="capitalize">{status}</span>
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4 text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewEmployee(employee);
                          }}
                          className="hover:bg-blue-100 hover:text-blue-700"
                        >
                          <Eye className="w-4 h-4" />
                          <span className="sr-only">View details</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {filteredEmployees.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No employees found</h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm || departmentFilter !== "all" || statusFilter !== "all" 
                    ? "Try adjusting your search criteria" 
                    : "Get started by adding your first employee"
                  }
                </p>
                {(!searchTerm && departmentFilter === "all" && statusFilter === "all") && (
                  <Button onClick={onAddEmployee} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Employee
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Employee Details Modal */}
      <EmployeeDetailsModal
        employee={selectedEmployee}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onEmployeeUpdated={onEmployeeUpdated}
      />
    </div>
  );
};
