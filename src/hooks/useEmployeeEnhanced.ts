import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { filterValidEmployeeColumns } from '@/utils/employeeSchemaValidator';
import type { Employee } from './useEmployeeData';

// Type definitions
export interface EmployeeTraining {
  id: string;
  employee_id: string;
  training_name: string;
  provider?: string | null;
  completion_date?: string | null;
  expiry_date?: string | null;
  certificate_number?: string | null;
  status: 'completed' | 'in_progress' | 'expired';
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface EmployeeWorkExperience {
  id: string;
  employee_id: string;
  company_name: string;
  position: string;
  start_date: string;
  end_date?: string | null;
  is_current_position: boolean;
  responsibilities?: string | null;
  achievements?: string | null;
  reason_for_leaving?: string | null;
  created_at: string;
  updated_at: string;
}

export interface EmployeeSkill {
  id: string;
  employee_id: string;
  skill_name: string;
  proficiency_level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  years_of_experience?: number | null;
  is_certified: boolean;
  certification_details?: string | null;
  created_at: string;
  updated_at: string;
}

export interface EmployeeNote {
  id: string;
  employee_id: string;
  category: string;
  title: string;
  content: string;
  is_confidential: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface EmployeeActivityLog {
  id: string;
  employee_id: string;
  action_type: string;
  table_name: string;
  field_name?: string | null;
  old_value?: string | null;
  new_value?: string | null;
  description: string;
  performed_by: string;
  performed_at: string;
}

export const useEmployeeEnhanced = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Update employee
  const updateEmployee = async (employeeId: string, data: Partial<Employee>) => {
    setIsLoading(true);
    try {
      // Filter out invalid columns
      const validData = filterValidEmployeeColumns(data);
      
      const { error } = await supabase
        .from('employees')
        .update({
          ...validData,
          updated_at: new Date().toISOString(),
        })
        .eq('id', employeeId);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Employee updated successfully',
      });

      return { success: true };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update employee',
        variant: 'destructive',
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // Delete employee
  const deleteEmployee = async (employeeId: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('employees')
        .delete()
        .eq('id', employeeId);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Employee deleted successfully',
      });

      return { success: true };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete employee',
        variant: 'destructive',
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // Training functions
  const fetchEmployeeTraining = async (employeeId: string): Promise<EmployeeTraining[]> => {
    try {
      const { data, error } = await supabase
        .from('employee_training')
        .select('*')
        .eq('employee_id', employeeId)
        .order('completion_date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error fetching training:', error);
      return [];
    }
  };

  const addTraining = async (employeeId: string, training: Partial<EmployeeTraining>) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('employee_training')
        .insert({
          employee_id: employeeId,
          training_name: training.training_name || '',
          provider: training.provider || null,
          completion_date: training.completion_date || null,
          expiry_date: training.expiry_date || null,
          certificate_number: training.certificate_number || null,
          status: training.status || 'completed',
          notes: training.notes || null,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Training record added successfully',
      });

      return { success: true, data };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to add training record',
        variant: 'destructive',
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // Work Experience functions
  const fetchEmployeeWorkExperience = async (employeeId: string): Promise<EmployeeWorkExperience[]> => {
    try {
      const { data, error } = await supabase
        .from('employee_work_experience')
        .select('*')
        .eq('employee_id', employeeId)
        .order('start_date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error fetching work experience:', error);
      return [];
    }
  };

  const addWorkExperience = async (employeeId: string, experience: Partial<EmployeeWorkExperience>) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('employee_work_experience')
        .insert({
          employee_id: employeeId,
          company_name: experience.company_name || '',
          position: experience.position || '',
          start_date: experience.start_date || '',
          end_date: experience.end_date || null,
          is_current_position: experience.is_current_position || false,
          responsibilities: experience.responsibilities || null,
          achievements: experience.achievements || null,
          reason_for_leaving: experience.reason_for_leaving || null,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Work experience added successfully',
      });

      return { success: true, data };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to add work experience',
        variant: 'destructive',
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // Skills functions
  const fetchEmployeeSkills = async (employeeId: string): Promise<EmployeeSkill[]> => {
    try {
      const { data, error } = await supabase
        .from('employee_skills')
        .select('*')
        .eq('employee_id', employeeId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error fetching skills:', error);
      return [];
    }
  };

  const addSkill = async (employeeId: string, skill: Partial<EmployeeSkill>) => {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('employee_skills')
        .insert({
          employee_id: employeeId,
          skill_name: skill.skill_name || '',
          proficiency_level: skill.proficiency_level || 'intermediate',
          years_of_experience: skill.years_of_experience || null,
          is_certified: skill.is_certified || false,
          certification_details: skill.certification_details || null,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Skill added successfully',
      });

      return { success: true, data };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to add skill',
        variant: 'destructive',
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // Notes functions
  const fetchEmployeeNotes = async (employeeId: string): Promise<EmployeeNote[]> => {
    try {
      const { data, error } = await supabase
        .from('employee_notes')
        .select('*')
        .eq('employee_id', employeeId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error fetching notes:', error);
      return [];
    }
  };

  const addNote = async (employeeId: string, note: Partial<EmployeeNote>) => {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('employee_notes')
        .insert({
          employee_id: employeeId,
          category: note.category || 'general',
          title: note.title || '',
          content: note.content || '',
          is_confidential: note.is_confidential || false,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Note added successfully',
      });

      return { success: true, data };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to add note',
        variant: 'destructive',
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // Activity Log functions
  const fetchEmployeeActivityLog = async (employeeId: string): Promise<EmployeeActivityLog[]> => {
    try {
      const { data, error } = await supabase
        .from('employee_activity_log')
        .select('*')
        .eq('employee_id', employeeId)
        .order('performed_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error fetching activity log:', error);
      return [];
    }
  };

  return {
    isLoading,
    updateEmployee,
    deleteEmployee,
    addTraining,
    addWorkExperience,
    addSkill,
    addNote,
    fetchEmployeeTraining,
    fetchEmployeeWorkExperience,
    fetchEmployeeSkills,
    fetchEmployeeNotes,
    fetchEmployeeActivityLog,
  };
};



