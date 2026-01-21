
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { AttendanceApprovalRequest, ApprovalAction } from '@/types/approval';
import { isValidUserIdForDB } from '@/utils/uuid';

interface User {
  id: string;
}

interface Company {
  id: string;
}

export const useApprovalRequests = (user: User | null, currentCompany: Company | null) => {
  const { toast } = useToast();
  const [requests, setRequests] = useState<AttendanceApprovalRequest[]>([]);
  const [actions, setActions] = useState<ApprovalAction[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchRequests = useCallback(async () => {
    if (!user || !currentCompany) {
      setIsLoading(false);
      return;
    }

    // Skip database query if user ID is not a valid UUID (e.g., dev mode user IDs)
    if (!isValidUserIdForDB(user.id)) {
      console.log('Skipping approval requests fetch for non-UUID user ID:', user.id);
      setRequests([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('attendance_approval_requests')
        .select('*')
        .eq('company_id', currentCompany.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Fetch approval requests error:', error);
        throw error;
      }
      
      // Type assertion to ensure proper typing
      const typedData = data?.map(item => ({
        ...item,
        request_type: item.request_type as 'location_request' | 'time_amendment' | 'late_arrival' | 'early_departure',
        status: item.status as 'pending' | 'approved' | 'rejected' | 'cancelled'
      })) || [];
      
      setRequests(typedData);
    } catch (error: any) {
      console.error('Failed to fetch approval requests:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch approval requests.',
        variant: 'destructive',
      });
      setRequests([]);
    } finally {
      setIsLoading(false);
    }
  }, [user, currentCompany, toast]);

  const fetchActions = useCallback(async () => {
    if (!user || !currentCompany) return;

    // Skip database query if user ID is not a valid UUID (e.g., dev mode user IDs)
    if (!isValidUserIdForDB(user.id)) {
      setActions([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('approval_actions')
        .select('*')
        .order('actioned_at', { ascending: false });

      if (error) throw error;
      
      // Type assertion to ensure proper typing
      const typedData = data?.map(item => ({
        ...item,
        action: item.action as 'approved' | 'rejected'
      })) || [];
      
      setActions(typedData);
    } catch (error: any) {
      console.error('Failed to fetch approval actions:', error);
      setActions([]);
    }
  }, [user, currentCompany]);

  const processApproval = async (requestId: string, action: 'approved' | 'rejected', comments?: string) => {
    if (!user) return;

    try {
      // Get the current request
      const { data: request, error: requestError } = await supabase
        .from('attendance_approval_requests')
        .select('*, approval_workflow_steps!inner(*)')
        .eq('id', requestId)
        .single();

      if (requestError) throw requestError;

      // Create approval action
      const { error: actionError } = await supabase
        .from('approval_actions')
        .insert({
          request_id: requestId,
          approver_user_id: user.id,
          step_order: request.current_step,
          action,
          comments,
        });

      if (actionError) throw actionError;

      // Update request status
      let updateData: any = { updated_at: new Date().toISOString() };

      if (action === 'rejected') {
        updateData.status = 'rejected';
        updateData.completed_at = new Date().toISOString();
      } else {
        // Check if this is the final step
        const { data: workflowSteps, error: stepsError } = await supabase
          .from('approval_workflow_steps')
          .select('*')
          .eq('workflow_id', request.workflow_id)
          .order('step_order');

        if (stepsError) throw stepsError;

        const maxStep = Math.max(...workflowSteps.map(step => step.step_order));
        
        if (request.current_step >= maxStep) {
          updateData.status = 'approved';
          updateData.completed_at = new Date().toISOString();
        } else {
          updateData.current_step = request.current_step + 1;
        }
      }

      const { error: updateError } = await supabase
        .from('attendance_approval_requests')
        .update(updateData)
        .eq('id', requestId);

      if (updateError) throw updateError;

      toast({
        title: `Request ${action === 'approved' ? 'Approved' : 'Rejected'}`,
        description: `The request has been ${action} successfully.`,
      });

      // Refresh data
      await fetchRequests();
      await fetchActions();

    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to process approval.',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    if (user && currentCompany) {
      fetchRequests();
      fetchActions();
    }
  }, [user?.id, currentCompany?.id, fetchRequests, fetchActions]);

  return {
    requests,
    actions,
    isLoading,
    processApproval,
    fetchRequests,
    refetch: () => {
      fetchRequests();
      fetchActions();
    },
  };
};
