import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Eye, CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCompanyData } from "@/hooks/useCompanyData";
import { useToast } from "@/hooks/use-toast";

interface OnboardingApplication {
  id: string;
  full_name: string;
  job_title: string;
  department: string;
  email: string;
  phone: string;
  start_date: string;
  status: string;
  created_at: string;
  submitted_by: string;
}

interface PendingApplicationsProps {
  onApplicationApproved?: () => void;
}

export const PendingApplications = ({ onApplicationApproved }: PendingApplicationsProps) => {
  const [applications, setApplications] = useState<OnboardingApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { currentCompany } = useCompanyData();
  const { toast } = useToast();

  const fetchApplications = async () => {
    if (!currentCompany) return;

    try {
      const { data, error } = await supabase
        .from('onboarding_applications')
        .select('*')
        .eq('company_id', currentCompany.id)
        .in('status', ['pending'])
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching applications:', error);
        return;
      }

      setApplications(data || []);
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (application: OnboardingApplication) => {
    setActionLoading(application.id);
    
    try {
      // Create employee record
      const { error: employeeError } = await supabase
        .from('employees')
        .insert([{
          company_id: currentCompany?.id,
          full_name: application.full_name,
          job_title: application.job_title,
          department: application.department,
          email: application.email,
          phone: application.phone,
          start_date: application.start_date,
          // Add other fields from application_data as needed
        }]);

      if (employeeError) {
        throw employeeError;
      }

      // Update application status
      const { error: updateError } = await supabase
        .from('onboarding_applications')
        .update({ 
          status: 'approved',
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', application.id);

      if (updateError) {
        throw updateError;
      }

      // Send invitation email with company code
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
      }

      toast({
        title: "Application Approved",
        description: `${application.full_name} has been added as an employee and will receive an invitation email.`,
      });

      // Refresh applications
      fetchApplications();
      onApplicationApproved?.();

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

  const handleReject = async (application: OnboardingApplication) => {
    setActionLoading(application.id);
    
    try {
      const { error } = await supabase
        .from('onboarding_applications')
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
        description: `Application for ${application.full_name} has been rejected.`,
      });

      // Refresh applications
      fetchApplications();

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
          <div className="text-center">Loading pending applications...</div>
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
              <AlertCircle className="w-5 h-5 text-orange-500" />
              <span>Pending Applications</span>
            </CardTitle>
            <CardDescription>
              Review and approve employee onboarding applications
            </CardDescription>
          </div>
          {applications.length > 0 && (
            <Badge variant="secondary" className="bg-orange-100 text-orange-700">
              {applications.length} pending
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {applications.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No pending applications at the moment.
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead>Name</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((application) => (
                  <TableRow key={application.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium">{application.full_name}</TableCell>
                    <TableCell>{application.job_title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{application.department}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{application.email}</div>
                        <div className="text-gray-500">{application.phone}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {new Date(application.start_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getStatusColor(application.status)} border flex items-center space-x-1 w-fit`}>
                        {getStatusIcon(application.status)}
                        <span className="capitalize">{application.status}</span>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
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
