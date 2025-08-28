import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { AllowanceType } from '@/types/payroll';

export const useAllowanceTypes = (companyId: string | null) => {
  const [allowanceTypes, setAllowanceTypes] = useState<AllowanceType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchAllowanceTypes = async () => {
    if (!companyId) return;

    setIsLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase
        .from('allowance_types')
        .select('*')
        .eq('company_id', companyId)
        .eq('is_active', true)
        .order('name');

      if (error) throw error;

      setAllowanceTypes(data || []);
    } catch (error: any) {
      console.error('Error fetching allowance types:', error);
      setError(error.message);
      toast({
        title: "Error",
        description: "Failed to load allowance types",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllowanceTypes();
  }, [companyId]);

  const refreshAllowanceTypes = () => {
    fetchAllowanceTypes();
  };

  return {
    allowanceTypes,
    isLoading,
    error,
    refreshAllowanceTypes
  };
};

