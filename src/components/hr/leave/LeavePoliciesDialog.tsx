import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, FileText, Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import { useCompanyData } from '@/hooks/useCompanyData';
import { LeavePolicyService } from '@/services/leave-policy-service';
import { useLeaveManagement } from '@/hooks/useLeaveManagement';

interface LeavePoliciesDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LeavePoliciesDialog = ({ isOpen, onClose }: LeavePoliciesDialogProps) => {
  const { currentCompany } = useCompanyData();
  const { leaveTypes } = useLeaveManagement();
  const [policies, setPolicies] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && currentCompany) {
      fetchPolicies();
    }
  }, [isOpen, currentCompany]);

  const fetchPolicies = async () => {
    if (!currentCompany) return;
    
    setLoading(true);
    try {
      const data = await LeavePolicyService.getLeavePolicies(currentCompany.id);
      setPolicies(data);
    } catch (error) {
      console.error('Error fetching policies:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Shield className="w-5 h-5" />
            <span>Leave Policies & Information</span>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="policies" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="policies">Custom Policies</TabsTrigger>
            <TabsTrigger value="leave-types">Leave Types</TabsTrigger>
          </TabsList>

          <TabsContent value="policies" className="mt-4">
            <ScrollArea className="h-[500px] pr-4">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2].map(i => (
                    <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
                  ))}
                </div>
              ) : policies.length > 0 ? (
                <div className="space-y-4">
                  {policies.map(policy => (
                    <Card key={policy.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{policy.name}</CardTitle>
                          <Badge variant={policy.isActive ? 'default' : 'secondary'}>
                            {policy.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <CardDescription>{policy.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-gray-500" />
                            <span className="text-gray-600">
                              Effective: {policy.effectiveFrom ? new Date(policy.effectiveFrom).toLocaleDateString() : 'Immediately'}
                            </span>
                          </div>
                          {policy.effectiveTo && (
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-4 h-4 text-gray-500" />
                              <span className="text-gray-600">
                                Expires: {new Date(policy.effectiveTo).toLocaleDateString()}
                              </span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-2">No custom policies created yet</p>
                  <p className="text-sm text-gray-400">
                    Go to Configuration &gt; Leave Policy to create custom policies
                  </p>
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="leave-types" className="mt-4">
            <ScrollArea className="h-[500px] pr-4">
              {leaveTypes.length > 0 ? (
                <div className="space-y-3">
                  {leaveTypes.map(type => (
                    <Card key={type.id}>
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <div 
                                className="w-3 h-3 rounded-full" 
                                style={{ backgroundColor: type.color || '#6B7280' }}
                              ></div>
                              <h4 className="font-semibold">{type.name}</h4>
                              {type.isStatutory && (
                                <Badge variant="outline" className="text-xs">Statutory</Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{type.description}</p>
                            <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                              <div>
                                <span className="font-medium">Days:</span> {type.defaultDays || 0} per year
                              </div>
                              {type.requiresApproval && (
                                <div className="flex items-center space-x-1">
                                  <CheckCircle className="w-3 h-3" />
                                  <span>Requires Approval</span>
                                </div>
                              )}
                              {type.canCarryOver && (
                                <div>
                                  <span className="font-medium">Carry Over:</span> Up to {type.maxCarryOverDays || 0} days
                                </div>
                              )}
                              {type.noticePeriod && (
                                <div>
                                  <span className="font-medium">Notice:</span> {type.noticePeriod} days
                                </div>
                              )}
                            </div>
                          </div>
                          <Badge variant={type.isActive ? 'default' : 'secondary'}>
                            {type.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-2">No leave types configured yet</p>
                  <p className="text-sm text-gray-400">
                    Go to Configuration &gt; Leave Types to add leave types
                  </p>
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};






