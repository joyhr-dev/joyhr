
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface EmployeeTraining {
  id: string;
  employee_id: string;
  course_name: string;
  institution: string;
  start_date: string;
  end_date: string;
  duration: number;
  certificate_url?: string;
  created_at: string;
}

export interface EmployeeWorkExperience {
  id: string;
  employee_id: string;
  job_title: string;
  company_name: string;
  start_date: string;
  end_date?: string;
  description: string;
  created_at: string;
}

export interface EmployeeSkill {
  id: string;
  employee_id: string;
  skill_name: string;
  proficiency_level: string;
  created_at: string;
}

export interface EmployeeNote {
  id: string;
  employee_id: string;
  note_type: string;
  content: string;
  attachments?: Array<{ name: string; url: string }>;
  created_at: string;
  created_by: string;
}

export interface EmployeeActivityLog {
  id: string;
  employee_id: string;
  activity_type: string;
  description: string;
  user_name?: string;
  created_at: string;
}

export interface EnhancedEmployee {
  id: string;
  employee_id: string;
  full_name: string;
  email: string;
  phone: string;
  ic_number?: string;
  passport_number?: string;
  date_of_birth?: string;
  gender?: string;
  nationality?: string;
  marital_status?: string;
  race?: string;
  religion?: string;
  job_title?: string;
  department?: string;
  hire_date?: string;
  employment_status?: string;
  address?: string;
  city?: string;
  state?: string;
  postcode?: string;
  emergency_contact_name?: string;
  emergency_contact_relation?: string;
  emergency_contact_phone?: string;
  spouse_working?: boolean;
  number_of_children?: number;
  children_in_higher_education?: number;
  has_disabled_children?: boolean;
  disabled_children_in_higher_education?: number;
  epf_number?: string;
  socso_number?: string;
  income_tax_number?: string;
  is_disabled?: boolean;
  bank_name?: string;
  bank_account_number?: string;
  created_at: string;
  updated_at: string;
}

export const useEmployeeEnhanced = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const updateEmployee = useCallback(async (employeeId: string, updates: Partial<EnhancedEmployee>) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('employees')
        .update(updates)
        .eq('id', employeeId)
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Employee updated successfully",
      });

      return { success: true, data };
    } catch (error) {
      console.error('Error updating employee:', error);
      toast({
        title: "Error",
        description: "Failed to update employee",
        variant: "destructive",
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const deleteEmployee = useCallback(async (employeeId: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('employees')
        .delete()
        .eq('id', employeeId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Employee deleted successfully",
      });

      return { success: true };
    } catch (error) {
      console.error('Error deleting employee:', error);
      toast({
        title: "Error",
        description: "Failed to delete employee",
        variant: "destructive",
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const addTraining = useCallback(async (training: Omit<EmployeeTraining, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('employee_training')
        .insert([training])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Training record added successfully",
      });

      return { success: true, data };
    } catch (error) {
      console.error('Error adding training:', error);
      toast({
        title: "Error",
        description: "Failed to add training record",
        variant: "destructive",
      });
      return { success: false, error };
    }
  }, [toast]);

  const addWorkExperience = useCallback(async (experience: Omit<EmployeeWorkExperience, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('employee_work_experience')
        .insert([experience])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Work experience added successfully",
      });

      return { success: true, data };
    } catch (error) {
      console.error('Error adding work experience:', error);
      toast({
        title: "Error",
        description: "Failed to add work experience",
        variant: "destructive",
      });
      return { success: false, error };
    }
  }, [toast]);

  const addSkill = useCallback(async (skill: Omit<EmployeeSkill, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('employee_skills')
        .insert([skill])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Skill added successfully",
      });

      return { success: true, data };
    } catch (error) {
      console.error('Error adding skill:', error);
      toast({
        title: "Error",
        description: "Failed to add skill",
        variant: "destructive",
      });
      return { success: false, error };
    }
  }, [toast]);

  const addNote = useCallback(async (note: Omit<EmployeeNote, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('employee_notes')
        .insert([note])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Note added successfully",
      });

      return { success: true, data };
    } catch (error) {
      console.error('Error adding note:', error);
      toast({
        title: "Error",
        description: "Failed to add note",
        variant: "destructive",
      });
      return { success: false, error };
    }
  }, [toast]);

  const fetchEmployeeTraining = useCallback(async (employeeId: string): Promise<EmployeeTraining[]> => {
    try {
      const { data, error } = await supabase
        .from('employee_training')
        .select('*')
        .eq('employee_id', employeeId)
        .order('start_date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching training:', error);
      return [];
    }
  }, []);

  const fetchEmployeeWorkExperience = useCallback(async (employeeId: string): Promise<EmployeeWorkExperience[]> => {
    try {
      const { data, error } = await supabase
        .from('employee_work_experience')
        .select('*')
        .eq('employee_id', employeeId)
        .order('start_date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching work experience:', error);
      return [];
    }
  }, []);

  const fetchEmployeeSkills = useCallback(async (employeeId: string): Promise<EmployeeSkill[]> => {
    try {
      const { data, error } = await supabase
        .from('employee_skills')
        .select('*')
        .eq('employee_id', employeeId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching skills:', error);
      return [];
    }
  }, []);

  const fetchEmployeeNotes = useCallback(async (employeeId: string): Promise<EmployeeNote[]> => {
    try {
      const { data, error } = await supabase
        .from('employee_notes')
        .select('*')
        .eq('employee_id', employeeId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching notes:', error);
      return [];
    }
  }, []);

  const fetchEmployeeActivityLog = useCallback(async (employeeId: string): Promise<EmployeeActivityLog[]> => {
    try {
      const { data, error } = await supabase
        .from('employee_activity_log')
        .select('*')
        .eq('employee_id', employeeId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching activity log:', error);
      return [];
    }
  }, []);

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
