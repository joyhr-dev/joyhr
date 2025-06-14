
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { Employee } from "@/hooks/useEmployeeData";

export interface EmployeeTraining {
  id: string;
  employee_id: string;
  training_name: string;
  provider: string | null;
  completion_date: string | null;
  expiry_date: string | null;
  certificate_number: string | null;
  status: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface EmployeeWorkExperience {
  id: string;
  employee_id: string;
  company_name: string;
  position: string;
  start_date: string;
  end_date: string | null;
  is_current_position: boolean | null;
  responsibilities: string | null;
  achievements: string | null;
  reason_for_leaving: string | null;
  created_at: string;
  updated_at: string;
}

export interface EmployeeSkill {
  id: string;
  employee_id: string;
  skill_name: string;
  proficiency_level: string | null;
  years_of_experience: number | null;
  is_certified: boolean | null;
  certification_details: string | null;
  created_at: string;
  updated_at: string;
}

export interface EmployeeNote {
  id: string;
  employee_id: string;
  category: string;
  title: string;
  content: string;
  is_confidential: boolean | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface EmployeeActivityLog {
  id: string;
  employee_id: string;
  action_type: string;
  table_name: string;
  field_name: string | null;
  old_value: string | null;
  new_value: string | null;
  description: string;
  performed_by: string;
  performed_at: string;
}

export const useEmployeeEnhanced = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const updateEmployee = async (employeeId: string, updates: Partial<Employee>) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('employees')
        .update(updates)
        .eq('id', employeeId);

      if (error) throw error;

      toast({
        title: "Employee Updated",
        description: "Employee information has been successfully updated.",
      });

      return { success: true };
    } catch (error: any) {
      console.error("Failed to update employee:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update employee.",
        variant: "destructive",
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  const deleteEmployee = async (employeeId: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('employees')
        .delete()
        .eq('id', employeeId);

      if (error) throw error;

      toast({
        title: "Employee Deleted",
        description: "Employee has been successfully removed from the system.",
      });

      return { success: true };
    } catch (error: any) {
      console.error("Failed to delete employee:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete employee.",
        variant: "destructive",
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // Training management
  const addTraining = async (training: Omit<EmployeeTraining, 'id' | 'created_at' | 'updated_at'>) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('employee_training')
        .insert(training);

      if (error) throw error;

      toast({
        title: "Training Added",
        description: "Training record has been successfully added.",
      });

      return { success: true };
    } catch (error: any) {
      console.error("Failed to add training:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to add training record.",
        variant: "destructive",
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  const updateTraining = async (trainingId: string, updates: Partial<EmployeeTraining>) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('employee_training')
        .update(updates)
        .eq('id', trainingId);

      if (error) throw error;

      toast({
        title: "Training Updated",
        description: "Training record has been successfully updated.",
      });

      return { success: true };
    } catch (error: any) {
      console.error("Failed to update training:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update training record.",
        variant: "destructive",
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTraining = async (trainingId: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('employee_training')
        .delete()
        .eq('id', trainingId);

      if (error) throw error;

      toast({
        title: "Training Deleted",
        description: "Training record has been successfully removed.",
      });

      return { success: true };
    } catch (error: any) {
      console.error("Failed to delete training:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete training record.",
        variant: "destructive",
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // Work Experience management
  const addWorkExperience = async (experience: Omit<EmployeeWorkExperience, 'id' | 'created_at' | 'updated_at'>) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('employee_work_experience')
        .insert(experience);

      if (error) throw error;

      toast({
        title: "Work Experience Added",
        description: "Work experience record has been successfully added.",
      });

      return { success: true };
    } catch (error: any) {
      console.error("Failed to add work experience:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to add work experience record.",
        variant: "destructive",
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // Skills management
  const addSkill = async (skill: Omit<EmployeeSkill, 'id' | 'created_at' | 'updated_at'>) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('employee_skills')
        .insert(skill);

      if (error) throw error;

      toast({
        title: "Skill Added",
        description: "Skill record has been successfully added.",
      });

      return { success: true };
    } catch (error: any) {
      console.error("Failed to add skill:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to add skill record.",
        variant: "destructive",
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // Notes management
  const addNote = async (note: Omit<EmployeeNote, 'id' | 'created_at' | 'updated_at'>) => {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const { error } = await supabase
        .from('employee_notes')
        .insert({ ...note, created_by: user.id });

      if (error) throw error;

      toast({
        title: "Note Added",
        description: "Note has been successfully added.",
      });

      return { success: true };
    } catch (error: any) {
      console.error("Failed to add note:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to add note.",
        variant: "destructive",
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch related data
  const fetchEmployeeTraining = async (employeeId: string) => {
    try {
      const { data, error } = await supabase
        .from('employee_training')
        .select('*')
        .eq('employee_id', employeeId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as EmployeeTraining[];
    } catch (error) {
      console.error("Failed to fetch training:", error);
      return [];
    }
  };

  const fetchEmployeeWorkExperience = async (employeeId: string) => {
    try {
      const { data, error } = await supabase
        .from('employee_work_experience')
        .select('*')
        .eq('employee_id', employeeId)
        .order('start_date', { ascending: false });

      if (error) throw error;
      return data as EmployeeWorkExperience[];
    } catch (error) {
      console.error("Failed to fetch work experience:", error);
      return [];
    }
  };

  const fetchEmployeeSkills = async (employeeId: string) => {
    try {
      const { data, error } = await supabase
        .from('employee_skills')
        .select('*')
        .eq('employee_id', employeeId)
        .order('skill_name');

      if (error) throw error;
      return data as EmployeeSkill[];
    } catch (error) {
      console.error("Failed to fetch skills:", error);
      return [];
    }
  };

  const fetchEmployeeNotes = async (employeeId: string) => {
    try {
      const { data, error } = await supabase
        .from('employee_notes')
        .select('*')
        .eq('employee_id', employeeId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as EmployeeNote[];
    } catch (error) {
      console.error("Failed to fetch notes:", error);
      return [];
    }
  };

  const fetchEmployeeActivityLog = async (employeeId: string) => {
    try {
      const { data, error } = await supabase
        .from('employee_activity_log')
        .select('*')
        .eq('employee_id', employeeId)
        .order('performed_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return data as EmployeeActivityLog[];
    } catch (error) {
      console.error("Failed to fetch activity log:", error);
      return [];
    }
  };

  return {
    isLoading,
    updateEmployee,
    deleteEmployee,
    addTraining,
    updateTraining,
    deleteTraining,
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
