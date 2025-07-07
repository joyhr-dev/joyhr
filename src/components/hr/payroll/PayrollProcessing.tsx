
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PayrollProcessingFlow } from "./PayrollProcessingFlow";
import { useToast } from "@/hooks/use-toast";
import { 
  Calculator, 
  CheckCircle, 
  Clock,
  AlertTriangle,
  Users,
  Calendar,
  TrendingUp,
  FileText
} from "lucide-react";
import { AppUser } from "@/types/user";

interface PayrollProcessingProps {
  user: AppUser;
}

export const PayrollProcessing = ({ user }: PayrollProcessingProps) => {
  const [activeTab, setActiveTab] = useState("new-run");
  const { toast } = useToast();

  // Mock data for existing payroll runs
  const existingRuns = [
    { 
      id: "1", 
      name: "Payroll - December 2024", 
      period: "Dec 1-31, 2024", 
      status: "processed", 
      employees: 25, 
      totalAmount: 125750.50,
      createdAt: "2024-12-01"
    },
    { 
      id: "2", 
      name: "Payroll - November 2024", 
      period: "Nov 1-30, 2024", 
      status: "preview", 
      employees: 24, 
      totalAmount: 118900.00,
      createdAt: "2024-11-01"
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'processed':
        return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Processed</Badge>;
      case 'preview':
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Preview</Badge>;
      case 'draft':
        return <Badge variant="outline"><AlertTriangle className="w-3 h-3 mr-1" />Draft</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleViewRun = (runId: string) => {
    toast({
      title: "Opening Payroll Run",
      description: `Loading payroll run details for ID: ${runId}`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Payroll Processing</h2>
          <p className="text-gray-600 mt-1">Complete payroll management with statutory calculations and employee selection</p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="flex items-center space-x-1">
            <Calculator className="w-4 h-4 text-blue-500" />
            <span>LHDN Compliant</span>
          </Badge>
          <Badge variant="secondary" className="flex items-center space-x-1">
            <TrendingUp className="w-4 h-4" />
            <span>Auto Calculations</span>
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="new-run">New Payroll Run</TabsTrigger>
          <TabsTrigger value="existing-runs">Existing Runs</TabsTrigger>
        </TabsList>

        <TabsContent value="new-run" className="mt-6">
          <PayrollProcessingFlow user={user} />
        </TabsContent>

        <TabsContent value="existing-runs" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <span>Existing Payroll Runs</span>
              </CardTitle>
              <CardDescription>View and manage previously created payroll runs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {existingRuns.map((run) => (
                  <div
                    key={run.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div>
                          <h4 className="font-medium text-gray-900">{run.name}</h4>
                          <p className="text-sm text-gray-600">{run.period}</p>
                        </div>
                        {getStatusBadge(run.status)}
                      </div>
                      <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Users className="w-4 h-4" />
                          <span>{run.employees} employees</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calculator className="w-4 h-4" />
                          <span>RM {run.totalAmount.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>Created: {new Date(run.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleViewRun(run.id)}>
                        View Details
                      </Button>
                      {run.status === 'preview' && (
                        <Button size="sm">
                          Continue Processing
                        </Button>
                      )}
                    </div>
                  </div>
                ))}

                {existingRuns.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-medium mb-2">No Payroll Runs Yet</h3>
                    <p className="mb-4">Create your first payroll run to get started</p>
                    <Button onClick={() => setActiveTab('new-run')}>
                      Create New Run
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
