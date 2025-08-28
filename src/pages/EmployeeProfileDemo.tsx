import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmployeeProfileView } from "@/components/hr/people/EmployeeProfileView";
import type { Employee } from "@/hooks/useEmployeeData";

// Sample employee data for testing
const sampleEmployee: Employee = {
  id: "1",
  employee_id: "EMP001",
  full_name: "Ahmad bin Abdullah",
  email: "ahmad.abdullah@company.com",
  phone: "+60 12-345 6789",
  ic_number: "850101-01-1234",
  passport_number: "",
  date_of_birth: "1985-01-01",
  gender: "Male",
  nationality: "Malaysia",
  marital_status: "Married",
  race: "Malay",
  religion: "Islam",
  job_title: "Senior Software Engineer",
  department: "Information Technology",
  hire_date: "2020-03-15",
  employment_status: "active",
  address: "123 Jalan Tunku, Taman Sri Petaling",
  city: "Kuala Lumpur",
  state: "Kuala Lumpur",
  postcode: "57100",
  emergency_contact_name: "Siti binti Ahmad",
  emergency_contact_relation: "Spouse",
  emergency_contact_phone: "+60 12-345 6790",
  spouse_working: true,
  number_of_children: 2,
  children_in_higher_education: 1,
  has_disabled_children: false,
  disabled_children_in_higher_education: 0,
  epf_number: "EPF123456789",
  socso_number: "SOCSO123456789",
  income_tax_number: "IT123456789",
  is_disabled: false,
  bank_name: "Maybank",
  bank_account_number: "1234-5678-9012",
  created_at: "2020-03-15T00:00:00Z",
  updated_at: "2024-01-15T00:00:00Z",
};

export const EmployeeProfileDemo = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleEmployeeUpdated = () => {
    console.log("Employee updated");
    // In a real app, this would refresh the employee list
  };

  return (
    <div className="container mx-auto p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Employee Profile View Demo
          </h1>
          <p className="text-gray-600 mb-6">
            This is a demonstration of the redesigned employee profile view with collapsible sections.
          </p>
          <Button 
            onClick={() => setIsModalOpen(true)}
            size="lg"
            className="bg-blue-600 hover:bg-blue-700"
          >
            Open Employee Profile
          </Button>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Features</h2>
          <ul className="space-y-2 text-gray-600">
            <li>• Collapsible sections for better mobile experience</li>
            <li>• All new employee registration fields included</li>
            <li>• Malaysian-specific data (races, religions, states, banks)</li>
            <li>• Training, experience, skills, and notes management</li>
            <li>• Activity logging and audit trail</li>
            <li>• Responsive design for all screen sizes</li>
          </ul>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Sample Employee Data</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p><strong>Name:</strong> {sampleEmployee.full_name}</p>
              <p><strong>Employee ID:</strong> {sampleEmployee.employee_id}</p>
              <p><strong>Job Title:</strong> {sampleEmployee.job_title}</p>
              <p><strong>Department:</strong> {sampleEmployee.department}</p>
            </div>
            <div>
              <p><strong>Email:</strong> {sampleEmployee.email}</p>
              <p><strong>Phone:</strong> {sampleEmployee.phone}</p>
              <p><strong>Nationality:</strong> {sampleEmployee.nationality}</p>
              <p><strong>Marital Status:</strong> {sampleEmployee.marital_status}</p>
            </div>
          </div>
        </div>
      </div>

      <EmployeeProfileView
        employee={sampleEmployee}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onEmployeeUpdated={handleEmployeeUpdated}
      />
    </div>
  );
};

