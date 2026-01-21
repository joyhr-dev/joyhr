
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Search, Filter, Users, Building, Calendar, UserCheck, AlertCircle, Plus, Building2 } from "lucide-react";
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
    // Use database employment_status if available, otherwise calculate
    if (employee.employment_status) {
      return employee.employment_status;
    }
    
    // Fallback to calculated status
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
      case 'permanent':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'resigned':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'retrenched':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'terminated':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'pending':
        return 'bg-gray-50 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
      case 'permanent':
        return <UserCheck className="w-3 h-3" />;
      case 'probation':
        return <AlertCircle className="w-3 h-3" />;
      case 'resigned':
      case 'retrenched':
      case 'terminated':
        return <Calendar className="w-3 h-3" />;
      case 'pending':
        return <Calendar className="w-3 h-3" />;
      default:
        return null;
    }
  };

  const getEmployeeCategoryColor = (category: string) => {
    switch (category) {
      case 'RESIDENT':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'NON_RESIDENT':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'REP':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'KNOWLEDGE_WORKER':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'C_SUITE':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getEmployeeCategoryLabel = (category: string) => {
    switch (category) {
      case 'RESIDENT':
        return 'Resident';
      case 'NON_RESIDENT':
        return 'Non-Resident';
      case 'REP':
        return 'REP';
      case 'KNOWLEDGE_WORKER':
        return 'Knowledge Worker';
      case 'C_SUITE':
        return 'C-Suite';
      default:
        return 'Resident';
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

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">Employee Directory</h3>
          <p className="text-gray-600 mt-1">
            Showing {filteredEmployees.length} of {employees.length} employees
          </p>
        </div>
        <Button onClick={onAddEmployee} className="bg-blue-600 hover:bg-blue-700 text-white px-6">
          <Plus className="w-4 h-4 mr-2" />
          Add Employee
        </Button>
      </div>

      {/* Search and Filter Section */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search by name, position, department, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map(dept => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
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

          {/* Active Filters Display */}
          {(searchTerm || departmentFilter !== "all" || statusFilter !== "all") && (
            <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t">
              <span className="text-sm text-gray-600">Filters:</span>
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
                  {departmentFilter}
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
                  {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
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
                className="text-xs h-6"
              >
                Clear all
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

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
                  <TableHead className="font-semibold text-gray-900">Category</TableHead>
                  <TableHead className="font-semibold text-gray-900">Start Date</TableHead>
                  <TableHead className="font-semibold text-gray-900">End Date</TableHead>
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
                        <Badge className={`${getEmployeeCategoryColor(employee.employee_category || 'RESIDENT')} border flex items-center space-x-1 w-fit`}>
                          <Building2 className="w-3 h-3" />
                          <span>{getEmployeeCategoryLabel(employee.employee_category || 'RESIDENT')}</span>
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
                        {employee.end_date ? (
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">
                              {new Date(employee.end_date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400 italic">-</span>
                        )}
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
