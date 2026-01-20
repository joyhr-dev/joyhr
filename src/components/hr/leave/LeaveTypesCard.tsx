
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Settings, Edit, Plus, AlertCircle, CheckCircle, Trash2, RefreshCw, Calendar, Clock, Shield, ArrowRight } from "lucide-react";
import { useLeaveManagement } from "@/hooks/useLeaveManagement";
import { LeaveTypeDialog } from "./LeaveTypeDialog";
import { LeaveType } from "@/types/leave";
import { useToast } from "@/hooks/use-toast";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface LeaveTypesCardProps {
  user: {
    role: string;
  };
  showAsInfo?: boolean;
}

export const LeaveTypesCard = ({ user, showAsInfo = false }: LeaveTypesCardProps) => {
  const canEditSettings = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedLeaveType, setSelectedLeaveType] = useState<LeaveType | null>(null);
  const { toast } = useToast();
  
  const {
    leaveTypes,
    isLoading,
    isInitialized,
    createLeaveType,
    updateLeaveType,
    deleteLeaveType,
    fetchLeaveTypes
  } = useLeaveManagement();

  const handleEditLeaveType = (leaveType: LeaveType) => {
    setSelectedLeaveType(leaveType);
    setIsDialogOpen(true);
  };

  const handleAddNewLeaveType = () => {
    setSelectedLeaveType(null);
    setIsDialogOpen(true);
  };

  const handleSaveLeaveType = async (leaveTypeData: Omit<LeaveType, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      if (selectedLeaveType) {
        await updateLeaveType(selectedLeaveType.id, leaveTypeData);
        toast({
          title: "Success",
          description: "Leave type updated successfully",
        });
      } else {
        await createLeaveType(leaveTypeData);
        toast({
          title: "Success",
          description: "Custom leave type created successfully",
        });
      }
      setIsDialogOpen(false);
      setSelectedLeaveType(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save leave type",
        variant: "destructive"
      });
    }
  };

  const handleDeleteLeaveType = async (id: string) => {
    try {
      await deleteLeaveType(id);
      toast({
        title: "Success",
        description: "Leave type deleted successfully",
      });
      setIsDialogOpen(false);
      setSelectedLeaveType(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete leave type",
        variant: "destructive"
      });
    }
  };

  const handleRefresh = () => {
    fetchLeaveTypes();
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>Leave Types</span>
          </CardTitle>
          <CardDescription>
            Managing company leave types and policies
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const renderTileHeader = (leaveType: LeaveType) => (
    <div className="bg-white p-4 border-b border-gray-200">
      <div className="flex items-center justify-between">
        {/* Leave Type Bubble */}
        <div 
          className="px-4 py-3 rounded-lg font-semibold text-white shadow-sm"
          style={{ 
            backgroundColor: leaveType.color,
            backgroundImage: `linear-gradient(135deg, ${leaveType.color} 0%, ${leaveType.color}dd 100%)`
          }}
        >
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-white opacity-80"></div>
            <h3 className="text-white drop-shadow-sm">{leaveType.name}</h3>
          </div>
        </div>
        
        {/* Type Indicator Bubble */}
        <div className="flex items-center space-x-2">
          <div className={`px-3 py-2 rounded-lg font-bold text-sm shadow-sm ${
            leaveType.isStatutory 
              ? 'bg-gray-100 text-gray-700 border border-gray-300' 
              : 'bg-gray-100 text-gray-700 border border-gray-300'
          }`}>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${
                leaveType.isStatutory ? 'bg-blue-500' : 'bg-emerald-500'
              }`}></div>
              <span>{leaveType.isStatutory ? 'STATUTORY' : 'CUSTOM'}</span>
            </div>
          </div>
          
          {!leaveType.isActive && (
            <Badge variant="secondary" className="text-xs bg-gray-500 text-white border-gray-400">
              Inactive
            </Badge>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Settings className="w-5 h-5" />
              <span>Leave Types</span>
            </div>
            {canEditSettings && !showAsInfo && (
              <div className="flex space-x-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleRefresh}
                  title="Refresh leave types from database"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleAddNewLeaveType}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Custom Leave Type
                </Button>
              </div>
            )}
          </div>
          <CardDescription>
            {showAsInfo 
              ? "Overview of company leave types and policies" 
              : "Manage company leave types, policies, and compliance"
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isInitialized ? (
            <div className="text-center py-8">
              <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Initializing leave management system...</p>
            </div>
          ) : leaveTypes.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">No leave types configured</p>
              {canEditSettings && (
                <Button onClick={handleAddNewLeaveType}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Leave Type
                </Button>
              )}
            </div>
          ) : (
            <>
              {showAsInfo ? (
                // Info view - enhanced display with colorful headers
                <div className="space-y-4">
                  {leaveTypes.map((leaveType) => (
                    <div key={leaveType.id} className="border rounded-lg overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 shadow-md">
                      {renderTileHeader(leaveType)}
                      
                      {/* Content */}
                      <div className="p-4 bg-gray-50">
                        <p className="text-sm text-gray-600 mb-3">{leaveType.description}</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                          <div className="text-center">
                            <div className="text-3xl font-bold drop-shadow-sm" style={{ color: leaveType.color }}>
                              {leaveType.defaultDays.toFixed(1)}
                            </div>
                            <div className="text-xs text-gray-500 font-medium">Days</div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm font-medium text-gray-700">
                              {leaveType.category.charAt(0).toUpperCase() + leaveType.category.slice(1)}
                            </div>
                            <div className="text-xs text-gray-500">Category</div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm font-medium text-gray-700">
                              {leaveType.requiresApproval ? 'Required' : 'Auto'}
                            </div>
                            <div className="text-xs text-gray-500">Approval</div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm font-medium text-gray-700">
                              {leaveType.canCarryOver ? 'Yes' : 'No'}
                            </div>
                            <div className="text-xs text-gray-500">Carry Over</div>
                          </div>
                        </div>
                        
                        {/* Enhanced Info */}
                        <div className="border-t pt-3 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-500">Base Entitlement:</span>
                            <span className="font-medium">{leaveType.baseEntitlement} days</span>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-500">Max Entitlement:</span>
                            <span className="font-medium">{leaveType.maxEntitlement} days</span>
                          </div>
                          {leaveType.serviceProgression.length > 1 && (
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-500">Service Levels:</span>
                              <span className="text-gray-600">{leaveType.serviceProgression.length} rules</span>
                            </div>
                          )}
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-500">Yearly Reset:</span>
                            <span className="text-gray-600 capitalize">{leaveType.yearlyResetType.replace('_', ' ')}</span>
                          </div>
                          {leaveType.allowManualOverride && (
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-500">Manual Override:</span>
                              <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                                Allowed
                              </Badge>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                // Management view - clean tile-based layout
                <div className="space-y-6">
                  {/* Leave Types Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {leaveTypes.map((leaveType) => (
                      <div
                        key={leaveType.id}
                        className={`relative border rounded-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden ${
                          leaveType.isActive ? 'bg-white shadow-md' : 'bg-gray-50 shadow-sm'
                        }`}
                      >
                        {renderTileHeader(leaveType)}

                        {/* Content */}
                        <div className="p-4">
                          {/* Description */}
                          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                            {leaveType.description}
                          </p>

                          {/* Key Information */}
                          <div className="space-y-2 mb-4">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-500">Days</span>
                              <span className="font-bold text-xl" style={{ color: leaveType.color }}>
                                {leaveType.defaultDays.toFixed(1)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-500">Category</span>
                              <Badge variant="outline" className="text-xs capitalize">
                                {leaveType.category}
                              </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-500">Approval</span>
                              <div className="flex items-center space-x-1">
                                {leaveType.requiresApproval ? (
                                  <Shield className="w-4 h-4 text-orange-500" />
                                ) : (
                                  <CheckCircle className="w-4 h-4 text-green-500" />
                                )}
                                <span className="text-xs text-gray-600">
                                  {leaveType.requiresApproval ? 'Required' : 'Auto'}
                                </span>
                              </div>
                            </div>
                            {leaveType.noticePeriod > 0 && (
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-500">Notice</span>
                                <div className="flex items-center space-x-1">
                                  <Clock className="w-4 h-4 text-gray-400" />
                                  <span className="text-xs text-gray-600">
                                    {leaveType.noticePeriod} days
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Enhanced Leave Type Information */}
                          <div className="space-y-2 mb-4 p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-500">Base Entitlement</span>
                              <span className="text-sm font-medium text-gray-700">
                                {leaveType.baseEntitlement} days
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-500">Max Entitlement</span>
                              <span className="text-sm font-medium text-gray-700">
                                {leaveType.maxEntitlement} days
                              </span>
                            </div>
                            {leaveType.serviceProgression.length > 1 && (
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-500">Service Levels</span>
                                <span className="text-xs text-gray-600">
                                  {leaveType.serviceProgression.length} rules
                                </span>
                              </div>
                            )}
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-500">Yearly Reset</span>
                              <span className="text-xs text-gray-600 capitalize">
                                {leaveType.yearlyResetType.replace('_', ' ')}
                              </span>
                            </div>
                            {leaveType.allowManualOverride && (
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-500">Manual Override</span>
                                <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                                  Allowed
                                </Badge>
                              </div>
                            )}
                          </div>

                          {/* Actions */}
                          {canEditSettings && (
                            <div className="flex items-center justify-between pt-3 border-t">
                              <div className="flex space-x-2">
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => handleEditLeaveType(leaveType)}
                                  className="h-8 px-2"
                                >
                                  <Edit className="w-3 h-3 mr-1" />
                                  Edit
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => handleDeleteLeaveType(leaveType.id)}
                                  className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="w-3 h-3 mr-1" />
                                  Delete
                                </Button>
                              </div>
                              {leaveType.canCarryOver && (
                                <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200 animate-pulse">
                                  Carry Over
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Leave Type Summary */}
                  <div className="pt-6 border-t">
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">System Leave Types:</span> {leaveTypes.filter(lt => lt.isStatutory).length} | 
                      <span className="font-medium ml-2">Custom Leave Types:</span> {leaveTypes.filter(lt => !lt.isStatutory).length}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <LeaveTypeDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        leaveType={selectedLeaveType}
        onSave={handleSaveLeaveType}
        onDelete={selectedLeaveType ? handleDeleteLeaveType : undefined}
      />
    </>
  );
};
