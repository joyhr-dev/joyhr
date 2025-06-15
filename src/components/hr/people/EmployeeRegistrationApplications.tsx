import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Eye, CheckCircle, XCircle, Clock, AlertCircle, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCompanyData } from "@/hooks/useCompanyData";
import { useToast } from "@/hooks/use-toast";

interface RegistrationApplication {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  job_title: string;
  department: string;
  company_code: string;
  status: string;
  created_at: string;
  application_data: any;
}

interface EmployeeRegistrationApplicationsProps {
  onApplicationProcessed?: () => void;
}

export const EmployeeRegistrationApplications = ({ onApplicationProcessed }: EmployeeRegistrationApplicationsProps) => {
  const [applications, setApplications] = useState<RegistrationApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<RegistrationApplication | null>(null);
  const { currentCompany } = useCompanyData();
  const { toast } = useToast();

  const fetchApplications = async () => {
    if (!currentCompany) {
      console.log('No current company found');
      setIsLoading(false);
      return;
    }

    console.log('Fetching applications for company:', currentCompany.code);

    try {
      const { data, error } = await supabase
        .from('employee_registration_applications')
        .select('*')
        .eq('company_code', currentCompany.code)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching registration applications:', error);
        toast({
          title: "Error",
          description: "Failed to fetch registration applications.",
          variant: "destructive",
        });
        return;
      }

      console.log('Found applications:', data?.length || 0);
      setApplications(data || []);
    } catch (error) {
      console.error('Failed to fetch registration applications:', error);
      toast({
        title: "Error",
        description: "Failed to fetch registration applications.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (application: RegistrationApplication) => {
    setActionLoading(application.id);
    
    try {
      // Update application status to approved
      const { error: updateError } = await supabase
        .from('employee_registration_applications')
        .update({ 
          status: 'approved',
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', application.id);

      if (updateError) {
        throw updateError;
      }

      // Create employee record
      const appData = application.application_data || application;
      const { error: employeeError } = await supabase
        .from('employees')
        .insert([{
          company_id: currentCompany?.id,
          full_name: application.full_name,
          email: application.email,
          phone: application.phone,
          ic_number: appData.icNumber,
          passport_number: appData.passportNumber,
          date_of_birth: appData.dateOfBirth || null,
          gender: appData.gender,
          nationality: appData.nationality || 'Malaysian',
          marital_status: appData.maritalStatus,
          race: appData.race,
          religion: appData.religion,
          job_title: application.job_title,
          department: application.department,
          address: appData.address,
          city: appData.city,
          state: appData.state,
          postcode: appData.postcode,
          emergency_contact_name: appData.emergencyContactName,
          emergency_contact_relation: appData.emergencyContactRelation,
          emergency_contact_phone: appData.emergencyContactPhone,
          start_date: new Date().toISOString().split('T')[0], // Set start date to today
          employment_type: 'Permanent'
        }]);

      if (employeeError) {
        console.error('Error creating employee:', employeeError);
        // Revert application status if employee creation fails
        await supabase
          .from('employee_registration_applications')
          .update({ status: 'pending' })
          .eq('id', application.id);
        throw employeeError;
      }

      // Send invitation email to the employee with company code
      try {
        await supabase.functions.invoke('send-signup-email', {
          body: {
            email: application.email,
            firstName: application.full_name.split(' ')[0] || application.full_name,
            lastName: application.full_name.split(' ').slice(1).join(' ') || '',
            companyCode: currentCompany?.code,
            siteUrl: window.location.origin
          }
        });
      } catch (emailError) {
        console.error('Error sending invitation email:', emailError);
        // Don't fail the whole process if email fails
      }

      toast({
        title: "Application Approved",
        description: `${application.full_name} has been approved and added as an employee. An invitation email has been sent.`,
      });

      // Refresh applications
      fetchApplications();
      onApplicationProcessed?.();

    } catch (error) {
      console.error('Failed to approve application:', error);
      toast({
        title: "Error",
        description: "Failed to approve application. Please try again.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (application: RegistrationApplication) => {
    setActionLoading(application.id);
    
    try {
      const { error } = await supabase
        .from('employee_registration_applications')
        .update({ 
          status: 'rejected',
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', application.id);

      if (error) {
        throw error;
      }

      toast({
        title: "Application Rejected",
        description: `Registration application for ${application.full_name} has been rejected.`,
      });

      // Refresh applications
      fetchApplications();
      onApplicationProcessed?.();

    } catch (error) {
      console.error('Failed to reject application:', error);
      toast({
        title: "Error",
        description: "Failed to reject application. Please try again.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'approved':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-3 h-3" />;
      case 'approved':
        return <CheckCircle className="w-3 h-3" />;
      case 'rejected':
        return <XCircle className="w-3 h-3" />;
      default:
        return null;
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [currentCompany]);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading registration applications...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-blue-500" />
              <span>Employee Registration Applications</span>
            </CardTitle>
            <CardDescription>
              Review and approve employee registration requests submitted through the registration portal
            </CardDescription>
          </div>
          {applications.length > 0 && (
            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
              {applications.length} pending
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {applications.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p>No pending registration applications at the moment.</p>
            <p className="text-sm text-gray-400 mt-2">
              Employees can register at: <span className="font-mono">/register?company={currentCompany?.code}</span>
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Applied Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((application) => (
                  <TableRow key={application.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium">{application.full_name}</TableCell>
                    <TableCell>{application.email}</TableCell>
                    <TableCell>{application.job_title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{application.department}</Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(application.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getStatusColor(application.status)} border flex items-center space-x-1 w-fit`}>
                        {getStatusIcon(application.status)}
                        <span className="capitalize">{application.status}</span>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setSelectedApplication(application)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Registration Application Details</DialogTitle>
                              <DialogDescription>
                                Review the complete application from {application.full_name}
                              </DialogDescription>
                            </DialogHeader>
                            {selectedApplication && (
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h4 className="font-semibold text-sm text-gray-600">Full Name</h4>
                                    <p>{selectedApplication.full_name}</p>
                                  </div>
                                  <div>
                                    <h4 className="font-semibold text-sm text-gray-600">Email</h4>
                                    <p>{selectedApplication.email}</p>
                                  </div>
                                  <div>
                                    <h4 className="font-semibold text-sm text-gray-600">Phone</h4>
                                    <p>{selectedApplication.phone}</p>
                                  </div>
                                  <div>
                                    <h4 className="font-semibold text-sm text-gray-600">Position</h4>
                                    <p>{selectedApplication.job_title}</p>
                                  </div>
                                </div>
                                {selectedApplication.application_data && (
                                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                                    <h4 className="font-semibold mb-2">Additional Details</h4>
                                    <div className="text-sm space-y-1">
                                      {selectedApplication.application_data.icNumber && (
                                        <p><span className="font-medium">IC Number:</span> {selectedApplication.application_data.icNumber}</p>
                                      )}
                                      {selectedApplication.application_data.address && (
                                        <p><span className="font-medium">Address:</span> {selectedApplication.application_data.address}</p>
                                      )}
                                      {selectedApplication.application_data.emergencyContactName && (
                                        <p><span className="font-medium">Emergency Contact:</span> {selectedApplication.application_data.emergencyContactName}</p>
                                      )}
                                    </div>
                                  </div>
                                )}
                                <div className="flex justify-end space-x-2 pt-4">
                                  <Button
                                    variant="outline"
                                    onClick={() => handleReject(selectedApplication)}
                                    disabled={actionLoading === selectedApplication.id}
                                    className="text-red-600 hover:text-red-700"
                                  >
                                    <XCircle className="w-4 h-4 mr-2" />
                                    Reject
                                  </Button>
                                  <Button
                                    onClick={() => handleApprove(selectedApplication)}
                                    disabled={actionLoading === selectedApplication.id}
                                    className="bg-green-600 hover:bg-green-700"
                                  >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Approve & Create Employee
                                  </Button>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleApprove(application)}
                          disabled={actionLoading === application.id}
                          className="text-green-600 hover:text-green-700 hover:bg-green-50"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleReject(application)}
                          disabled={actionLoading === application.id}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <XCircle className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
