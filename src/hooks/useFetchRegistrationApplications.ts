
import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { RegistrationApplication } from "./useEmployeeRegistrationApplications";

export const useFetchRegistrationApplications = (currentCompany: any, setApplications: (apps: RegistrationApplication[]) => void, setIsLoading: (v: boolean) => void) => {
  const { toast } = useToast();

  return useCallback(async () => {
    if (!currentCompany) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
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
  }, [currentCompany, toast, setApplications, setIsLoading]);
};

