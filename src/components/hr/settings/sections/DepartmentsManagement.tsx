
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Users, Plus, X, Edit, Save, User } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

interface Department {
  id: string;
  name: string;
  description: string;
  headOfDepartment: string;
  employeeCount: number;
  budget: number;
  isActive: boolean;
}

export const DepartmentsManagement = () => {
  const { toast } = useToast();
  
  const [departments, setDepartments] = useState<Department[]>([
    {
      id: "1",
      name: "Human Resources",
      description: "Managing employee relations and organizational development",
      headOfDepartment: "Sarah Johnson",
      employeeCount: 8,
      budget: 500000,
      isActive: true
    },
    {
      id: "2",
      name: "Information Technology",
      description: "Technology infrastructure and software development",
      headOfDepartment: "Michael Chen",
      employeeCount: 15,
      budget: 1200000,
      isActive: true
    },
    {
      id: "3",
      name: "Finance",
      description: "Financial planning, accounting, and budget management",
      headOfDepartment: "David Wilson",
      employeeCount: 6,
      budget: 400000,
      isActive: true
    }
  ]);

  const [newDepartment, setNewDepartment] = useState({
    name: "",
    description: "",
    headOfDepartment: "",
    budget: 0
  });

  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);

  const addDepartment = () => {
    if (newDepartment.name.trim()) {
      const department: Department = {
        id: Date.now().toString(),
        ...newDepartment,
        employeeCount: 0,
        isActive: true
      };
      setDepartments([...departments, department]);
      setNewDepartment({ name: "", description: "", headOfDepartment: "", budget: 0 });
      toast({
        title: "Department Added",
        description: `${newDepartment.name} has been added successfully.`,
      });
    }
  };

  const removeDepartment = (id: string) => {
    setDepartments(departments.filter(dept => dept.id !== id));
    toast({
      title: "Department Removed",
      description: "Department has been removed successfully.",
    });
  };

  const updateDepartment = (updatedDept: Department) => {
    setDepartments(departments.map(dept => 
      dept.id === updatedDept.id ? updatedDept : dept
    ));
    setEditingDepartment(null);
    toast({
      title: "Department Updated",
      description: "Department has been updated successfully.",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-blue-600" />
            <span>Department Management</span>
          </CardTitle>
          <CardDescription>Manage organizational departments and their details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-2">
            <Input
              placeholder="Department name"
              value={newDepartment.name}
              onChange={(e) => setNewDepartment({...newDepartment, name: e.target.value})}
            />
            <Input
              placeholder="Head of Department"
              value={newDepartment.headOfDepartment}
              onChange={(e) => setNewDepartment({...newDepartment, headOfDepartment: e.target.value})}
            />
            <Input
              type="number"
              placeholder="Budget"
              value={newDepartment.budget || ""}
              onChange={(e) => setNewDepartment({...newDepartment, budget: Number(e.target.value)})}
            />
            <Button onClick={addDepartment} size="icon">
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          <div className="grid gap-4">
            {departments.map((department) => (
              <div key={department.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium">{department.name}</h4>
                    <Badge variant={department.isActive ? "default" : "secondary"}>
                      {department.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{department.description}</p>
                  <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                    <span className="flex items-center">
                      <User className="w-3 h-3 mr-1" />
                      Head: {department.headOfDepartment}
                    </span>
                    <span>{department.employeeCount} employees</span>
                    <span>Budget: RM {department.budget.toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => setEditingDepartment(department)}>
                        <Edit className="w-3 h-3" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit Department</DialogTitle>
                        <DialogDescription>Update department information</DialogDescription>
                      </DialogHeader>
                      {editingDepartment && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label>Department Name</Label>
                            <Input
                              value={editingDepartment.name}
                              onChange={(e) => setEditingDepartment({...editingDepartment, name: e.target.value})}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea
                              value={editingDepartment.description}
                              onChange={(e) => setEditingDepartment({...editingDepartment, description: e.target.value})}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Head of Department</Label>
                            <Input
                              value={editingDepartment.headOfDepartment}
                              onChange={(e) => setEditingDepartment({...editingDepartment, headOfDepartment: e.target.value})}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Budget</Label>
                            <Input
                              type="number"
                              value={editingDepartment.budget}
                              onChange={(e) => setEditingDepartment({...editingDepartment, budget: Number(e.target.value)})}
                            />
                          </div>
                          <Button onClick={() => updateDepartment(editingDepartment)} className="w-full">
                            <Save className="w-4 h-4 mr-2" />
                            Update Department
                          </Button>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeDepartment(department.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
